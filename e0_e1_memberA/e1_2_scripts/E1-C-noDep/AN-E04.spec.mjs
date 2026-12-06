import { test, expect } from "../../../shared/fixture.mjs";

test("库点管理员为 D3 新建放号计划并校验配额汇总与相邻日期不受影响", async ({ openSession }) => {
  const page = await openSession("depot_admin", "/#/booking/quota");

  const rows = page.locator(".el-table__body-wrapper tbody tr");
  await expect(rows.first()).toBeVisible();

  // 记录相邻日期 D2（列表第二行）的线上/现场配额初始值
  const d2Row = rows.nth(1);
  const d2Date = (await d2Row.locator("td").nth(0).innerText()).trim();
  const d2OnlineInit = (await d2Row.locator("td").nth(5).innerText()).trim();
  const d2OnsiteInit = (await d2Row.locator("td").nth(6).innerText()).trim();
  expect(d2OnlineInit).toMatch(/^\d+\s*\/\s*\d+$/);
  expect(d2OnsiteInit).toMatch(/^\d+\s*\/\s*\d+$/);

  // 打开设置放号弹窗
  await page.getByRole("button", { name: "设置放号" }).click();
  const dialog = page.getByRole("dialog", { name: "设置放号" });
  await expect(dialog).toBeVisible();

  // 选择放号日期 D3（D2 的次日）
  const d3Date = (() => {
    const d = new Date(`${d2Date}T00:00:00`);
    d.setDate(d.getDate() + 1);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  })();
  const dateInput = dialog.getByRole("combobox", { name: "放号日期 *" });
  await dateInput.click();
  await dateInput.fill(d3Date);
  await dateInput.press("Enter");
  await expect(dateInput).toHaveValue(d3Date);

  // 当日最大车辆配额填 11
  const maxQuota = dialog.getByRole("spinbutton", { name: "当日最大车辆配额" });
  await maxQuota.fill("11");
  await expect(maxQuota).toHaveValue("11");

  // 配置上午段 08:00-10:00 线上 5、现场 2
  const segRows = dialog.locator(".el-table__body-wrapper tbody tr");
  await expect(segRows).toHaveCount(2);

  const morningRow = segRows.nth(0);
  await morningRow.getByRole("combobox", { name: "开始时间" }).fill("08:00");
  await morningRow.getByRole("combobox", { name: "开始时间" }).press("Enter");
  await morningRow.getByRole("combobox", { name: "结束时间" }).fill("10:00");
  await morningRow.getByRole("combobox", { name: "结束时间" }).press("Enter");
  await morningRow.getByRole("spinbutton", { name: "线上配额" }).fill("5");
  await morningRow.getByRole("spinbutton", { name: "现场配额" }).fill("2");
  await expect(morningRow.getByRole("combobox", { name: "开始时间" })).toHaveValue("08:00");
  await expect(morningRow.getByRole("combobox", { name: "结束时间" })).toHaveValue("10:00");
  await expect(morningRow.getByRole("spinbutton", { name: "线上配额" })).toHaveValue("5");
  await expect(morningRow.getByRole("spinbutton", { name: "现场配额" })).toHaveValue("2");

  // 配置下午段 14:00-16:00 线上 3、现场 1
  const afternoonRow = segRows.nth(1);
  await afternoonRow.getByRole("combobox", { name: "开始时间" }).fill("14:00");
  await afternoonRow.getByRole("combobox", { name: "开始时间" }).press("Enter");
  await afternoonRow.getByRole("combobox", { name: "结束时间" }).fill("16:00");
  await afternoonRow.getByRole("combobox", { name: "结束时间" }).press("Enter");
  await afternoonRow.getByRole("spinbutton", { name: "线上配额" }).fill("3");
  await afternoonRow.getByRole("spinbutton", { name: "现场配额" }).fill("1");
  await expect(afternoonRow.getByRole("combobox", { name: "开始时间" })).toHaveValue("14:00");
  await expect(afternoonRow.getByRole("combobox", { name: "结束时间" })).toHaveValue("16:00");
  await expect(afternoonRow.getByRole("spinbutton", { name: "线上配额" })).toHaveValue("3");
  await expect(afternoonRow.getByRole("spinbutton", { name: "现场配额" })).toHaveValue("1");

  // 保存
  await dialog.getByRole("button", { name: "确定" }).click();
  await expect(dialog).toBeHidden();

  // 刷新页面
  await page.reload();
  await expect(rows.first()).toBeVisible();

  // 定位 D3 行
  const d3Row = rows.filter({ has: page.locator(`td:first-child span:text-is("${d3Date}")`) });
  await expect(d3Row).toHaveCount(1);

  // D3 线上配额严格等于 8
  const d3Online = (await d3Row.locator("td").nth(5).innerText()).trim();
  expect(d3Online).toMatch(/^\d+\s*\/\s*8$/);

  // D3 现场配额等于 3
  const d3Onsite = (await d3Row.locator("td").nth(6).innerText()).trim();
  expect(d3Onsite).toMatch(/^\d+\s*\/\s*3$/);

  // D3 时间段显示 2 / 2 段启用
  await expect(d3Row.locator("td").nth(7)).toContainText("2 / 2 段启用");

  // D3 当日最大配额为 11
  await expect(d3Row.locator("td").nth(4)).toHaveText("11");

  // D2 线上/现场配额保持初始值不变
  const d2RowAfter = rows.filter({ has: page.locator(`td:first-child span:text-is("${d2Date}")`) });
  await expect(d2RowAfter).toHaveCount(1);
  await expect(d2RowAfter.locator("td").nth(5)).toHaveText(d2OnlineInit);
  await expect(d2RowAfter.locator("td").nth(6)).toHaveText(d2OnsiteInit);
});
