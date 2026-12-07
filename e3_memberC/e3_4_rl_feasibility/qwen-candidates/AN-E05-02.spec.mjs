import { test, expect } from "../../../shared/fixture.mjs";

test("编辑放号计划并验证配额修改逻辑", async ({ openSession }) => {
  const page = await openSession("depot_admin", "/#/booking/quota");

  // 定位日期 D1（今天 + 2 天）的放号计划并点击「编辑」
  const d1Date = new Date();
  d1Date.setDate(d1Date.getDate() + 2);
  const d1DateString = d1Date.toISOString().split('T')[0];

  const d1Row = page.locator(`tr:has-text("${d1DateString}")`);
  await d1Row.getByText("编辑").click();

  // 验证初始状态：线上合计 6，现场合计 2，当日最大车辆配额 11
  await expect(page.getByText("线上配额（已用/总量）")).toHaveText("0 / 6");
  await expect(page.getByText("现场配额（已用/总量）")).toHaveText("0 / 2");
  await expect(page.getByLabel("当日最大车辆配额")).toHaveValue("11");

  // 尝试将线上配额改为合计 14（超出限制）
  const onlineQuotaInputs = page.locator(".el-table__body").locator("tr").first().locator("spinbutton");
  const firstOnlineInput = onlineQuotaInputs.nth(2); // 第三个输入框是线上配额
  await firstOnlineInput.fill("14");

  // 点击保存，应被拒绝并提示
  await page.getByRole("button", { name: "确定" }).click();
  await expect(page.getByText("线上配额总和不能超过当日最大配额")).toBeVisible();

  // 恢复线上配额为 8
  await firstOnlineInput.fill("8");

  // 再次保存，应成功
  await page.getByRole("button", { name: "确定" }).click();

  // 刷新页面验证 D1 的线上配额为 8、现场配额仍为 2
  await page.reload();
  const d1RowAfterRefresh = page.locator(`tr:has-text("${d1DateString}")`);
  await expect(d1RowAfterRefresh.getByText("0 / 8")).toBeVisible(); // 线上配额 8
  await expect(d1RowAfterRefresh.getByText("0 / 2")).toBeVisible(); // 现场配额 2

  // 验证相邻日期 D2 的配额保持初始值不变
  const d2Date = new Date();
  d2Date.setDate(d2Date.getDate() + 3);
  const d2DateString = d2Date.toISOString().split('T')[0];
  const d2Row = page.locator(`tr:has-text("${d2DateString}")`);
  await expect(d2Row.getByText("0 / 5")).toBeVisible(); // D2 线上配额初始为 5
  await expect(d2Row.getByText("0 / 1")).toBeVisible(); // D2 现场配额初始为 1
});
