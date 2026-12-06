import { test, expect } from "../../../shared/fixture.mjs";

test("库点管理员为 D3 新建放号计划并验证配额汇总与 D2 不受影响", async ({ openSession }) => {
  const page = await openSession("depot_admin", "/#/booking/quota");

  const rows = page.locator(".el-table__body-wrapper tbody tr");
  await expect(rows.first()).toBeVisible();

  // 读取相邻日期 D2（列表第二行）的线上/现场配额初始值
  const d2Row = rows.nth(1);
  const d2Date = (await d2Row.locator("td").nth(0).innerText()).trim();
  const d2OnlineInit = (await d2Row.locator("td").nth(5).innerText()).trim();
  const d2OnsiteInit = (await d2Row.locator("td").nth(6).innerText()).trim();
  expect(d2Date).toMatch(/^\d{4}-\d{2}-\d{2}$/);

  // 打开设置放号弹窗
  await page.getByRole("button", { name: "设置放号" }).click();
  const dialog = page.getByRole("dialog", { name: "设置放号" });
  await expect(dialog).toBeVisible();

  // 设置放号日期为 D3（D2 的次日）
  const d2 = new Date(d2Date + "T00:00:00");
  const d3 = new Date(d2.getTime() + 24 * 60 * 60 * 1000);
  const d3Date = d3.toISOString().slice(0, 10);

  const dateInput = dialog.getByRole("combobox", { name: "放号日期 *" });
  await dateInput.click();
  await dateInput.fill(d3Date);
  await dateInput.press("Enter");

  // 当日最大车辆配额填 11
  const maxQuota = dialog.getByRole("spinbutton", { name: "当日最大车辆配额" });
  await maxQuota.fill("11");
  await expect(maxQuota).toHaveValue("11");

  // 配置上午段 08:00-10:00 线上 5、现场 2
  const segRows = dialog.locator(".el-table__body-wrapper tbody tr");
  await expect(segRows).toHaveCount(2);

  const morningRow = segRows.nth(0);
  await morningRow.getByRole("combobox", { name: "开始时间" }).fill("08:00");
  await morningRow.getByRole("combobox", { name: "结束时间" }).fill("10:00");
  await morningRow.getByRole("spinbutton", { name: "线上配额" }).fill("5");
  await morningRow.getByRole("spinbutton", { name: "现场配额" }).fill("2");

  // 配置下午段 14:00-16:00 线上 3、现场 1
  const afternoonRow = segRows.nth(1);
  await afternoonRow.getByRole("combobox", { name: "开始时间" }).fill("14:00");
  await afternoonRow.getByRole("combobox", { name: "结束时间" }).fill("16:00");
  await afternoonRow.getByRole("spinbutton", { name: "线上配额" }).fill("3");
  await afternoonRow.getByRole("spinbutton", { name: "现场配额" }).fill("1");

  // 校验两段配置与启用状态
  await expect(morningRow.getByRole("combobox", { name: "开始时间" })).toHaveValue("08:00");
  await expect(morningRow.getByRole("combobox", { name: "结束时间" })).toHaveValue("10:00");
  await expect(morningRow.getByRole("spinbutton", { name: "线上配额" })).toHaveValue("5");
  await expect(morningRow.getByRole("spinbutton", { name: "现场配额" })).toHaveValue("2");
  await expect(morningRow.getByRole("switch", { name: "启用时段" })).toBeChecked();

  await expect(afternoonRow.getByRole("combobox", { name: "开始时间" })).toHaveValue("14:00");
  await expect(afternoonRow.getByRole("combobox", { name: "结束时间" })).toHaveValue("16:00");
  await expect(afternoonRow.getByRole("spinbutton", { name: "线上配额" })).toHaveValue("3");
  await expect(afternoonRow.getByRole("spinbutton", { name: "现场配额" })).toHaveValue("1");
  await expect(afternoonRow.getByRole("switch", { name: "启用时段" })).toBeChecked();

  // 保存
  await dialog.getByRole("button", { name: "确定" }).click();
  await expect(dialog).toBeHidden();

  // 刷新页面验证持久化
  await page.reload();
  await expect(rows.first()).toBeVisible();

  const d3Row = rows.filter({ hasText: d3Date });
  await expect(d3Row).toHaveCount(1);

  // D3 线上配额 = 5 + 3 = 8
  const d3Online = (await d3Row.locator("td").nth(5).innerText()).trim();
  expect(d3Online).toBe("0 / 8");

  // D3 现场配额 = 2 + 1 = 3
  const d3Onsite = (await d3Row.locator("td").nth(6).innerText()).trim();
  expect(d3Onsite).toBe("0 / 3");

  // D3 时间段 2 / 2 段启用
  const d3Segments = (await d3Row.locator("td").nth(7).innerText()).trim();
  expect(d3Segments).toBe("2 / 2 段启用");

  // D3 当日最大配额 11
  const d3Max = (await d3Row.locator("td").nth(4).innerText()).trim();
  expect(d3Max).toBe("11");

  // D2 配额保持初始值不变
  const d2RowAfter = rows.filter({ hasText: d2Date });
  await expect(d2RowAfter).toHaveCount(1);
  const d2OnlineAfter = (await d2RowAfter.locator("td").nth(5).innerText()).trim();
  const d2OnsiteAfter = (await d2RowAfter.locator("td").nth(6).innerText()).trim();
  expect(d2OnlineAfter).toBe(d2OnlineInit);
  expect(d2OnsiteAfter).toBe(d2OnsiteInit);
});
