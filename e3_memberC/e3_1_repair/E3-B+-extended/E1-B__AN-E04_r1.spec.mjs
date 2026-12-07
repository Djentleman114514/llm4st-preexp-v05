import { test, expect } from "../../../shared/fixture.mjs";

test("库点管理员为 D3 新建放号计划并校验配额汇总与 D2 不受影响", async ({ openSession }) => {
  const page = await openSession("depot_admin", "/#/booking/quota");

  const table = page.locator(".el-table__body-wrapper tbody");
  await expect(table.locator("tr").first()).toBeVisible();

  const rowByDate = (date) => table.locator("tr").filter({ hasText: date });

  // 查找 D2 行
  const d2Row = rowByDate("2026-12-08");
  await expect(d2Row).toHaveCount(1);

  const d2OnlineCell = d2Row.locator("td").nth(5);
  const d2OfflineCell = d2Row.locator("td").nth(6);

  const d2OnlineInitial = (await d2OnlineCell.innerText()).trim();
  const d2OfflineInitial = (await d2OfflineCell.innerText()).trim();
  expect(d2OnlineInitial).toMatch(/0\s*\/\s*6/);
  expect(d2OfflineInitial).toMatch(/0\s*\/\s*2/);

  // 点击「设置放号」按钮
  await page.getByRole("button", { name: "设置放号" }).click();

  const dialog = page.getByRole("dialog", { name: "设置放号" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("combobox", { name: "放号日期 *" })).toBeVisible();
  await expect(dialog.getByRole("spinbutton", { name: "当日最大车辆配额" })).toBeVisible();
  await expect(dialog.getByRole("button", { name: "加上午段" })).toBeVisible();
  await expect(dialog.getByRole("button", { name: "加下午段" })).toBeVisible();

  // 设置放号日期为 D3 (2026-12-09)
  const dateInput = dialog.getByRole("combobox", { name: "放号日期 *" });
  await dateInput.click();
  await dateInput.fill("2026-12-09");
  await dateInput.press("Enter");
  await expect(dateInput).toHaveValue("2026-12-09");

  // 设置当日最大车辆配额为 11
  const maxQuota = dialog.getByRole("spinbutton", { name: "当日最大车辆配额" });
  await maxQuota.fill("11");
  await expect(maxQuota).toHaveValue("11");

  // 配置上午时间段 (08:00-10:00)
  const timeRows = dialog.locator(".el-table__body-wrapper tbody tr");
  await expect(timeRows).toHaveCount(2);

  const morningRow = timeRows.nth(0);
  await morningRow.getByRole("combobox", { name: "开始时间" }).fill("08:00");
  await morningRow.getByRole("combobox", { name: "结束时间" }).fill("10:00");
  await morningRow.getByRole("spinbutton", { name: "线上配额" }).fill("5");
  await morningRow.getByRole("spinbutton", { name: "现场配额" }).fill("2");
  await expect(morningRow.getByRole("switch", { name: "启用时段" })).toBeChecked();
  await expect(morningRow.getByRole("combobox", { name: "开始时间" })).toHaveValue("08:00");
  await expect(morningRow.getByRole("combobox", { name: "结束时间" })).toHaveValue("10:00");
  await expect(morningRow.getByRole("spinbutton", { name: "线上配额" })).toHaveValue("5");
  await expect(morningRow.getByRole("spinbutton", { name: "现场配额" })).toHaveValue("2");

  // 配置下午时间段 (14:00-16:00)
  const afternoonRow = timeRows.nth(1);
  await afternoonRow.getByRole("combobox", { name: "开始时间" }).fill("14:00");
  await afternoonRow.getByRole("combobox", { name: "结束时间" }).fill("16:00");
  await afternoonRow.getByRole("spinbutton", { name: "线上配额" }).fill("3");
  await afternoonRow.getByRole("spinbutton", { name: "现场配额" }).fill("1");
  await expect(afternoonRow.getByRole("switch", { name: "启用时段" })).toBeChecked();
  await expect(afternoonRow.getByRole("combobox", { name: "开始时间" })).toHaveValue("14:00");
  await expect(afternoonRow.getByRole("combobox", { name: "结束时间" })).toHaveValue("16:00");
  await expect(afternoonRow.getByRole("spinbutton", { name: "线上配额" })).toHaveValue("3");
  await expect(afternoonRow.getByRole("spinbutton", { name: "现场配额" })).toHaveValue("1");

  // 校验合计配额
  await expect(dialog.getByText("合计 8 / 11")).toBeVisible();

  // 点击确定保存
  await dialog.getByRole("button", { name: "确定" }).click();
  await expect(dialog).toBeHidden();

  // 刷新页面
  await page.reload();
  await expect(table.locator("tr").first()).toBeVisible();

  // 验证 D3 的数据
  const d3Row = rowByDate("2026-12-09");
  await expect(d3Row).toHaveCount(1);

  await expect(d3Row.locator("td").nth(5)).toHaveText(/0\s*\/\s*8/);
  await expect(d3Row.locator("td").nth(6)).toHaveText(/0\s*\/\s*3/);
  await expect(d3Row.locator("td").nth(7)).toHaveText(/2\s*\/\s*2\s*段启用/);
  await expect(d3Row.locator("td").nth(4)).toHaveText("11");

  // 验证 D2 的数据未受影响
  const d2RowAfter = rowByDate("2026-12-08");
  await expect(d2RowAfter).toHaveCount(1);
  await expect(d2RowAfter.locator("td").nth(5)).toHaveText(d2OnlineInitial);
  await expect(d2RowAfter.locator("td").nth(6)).toHaveText(d2OfflineInitial);
});
