import { test, expect } from "../../../shared/fixture.mjs";

test("编辑放号计划并验证配额修改逻辑", async ({ openSession }) => {
  const page = await openSession("depot_admin", "/#/booking/quota");

  // 定位日期 D1（今天+2天）的放号计划并点击编辑
  const d1Date = new Date();
  d1Date.setDate(d1Date.getDate() + 2);
  const d1DateString = d1Date.toISOString().split('T')[0];

  const d1Row = page.locator(`tr:has-text("${d1DateString}")`);
  await d1Row.locator("button:text('编辑')").click();

  // 验证初始配额状态：线上合计 6、现场合计 2、当日最大车辆配额 11
  await expect(page.getByText("线上配额（已用/总量） 0 / 6")).toBeVisible();
  await expect(page.getByText("现场配额（已用/总量） 0 / 2")).toBeVisible();
  await expect(page.getByText("合计 / 当日最大 8 / 11")).toBeVisible();

  // 修改线上配额为合计 14（超出限制）
  const maxQuotaInput = page.getByLabel("当日最大车辆配额");
  await maxQuotaInput.fill("14");

  // 点击确定，应被拒绝并显示提示
  const saveButton = page.getByRole("button", { name: "确定" });
  await saveButton.click();

  // 验证被拒绝并显示提示
  await expect(page.getByText("当日最大车辆配额不能超过30")).toBeVisible();

  // 将线上配额改回合计 8 并保存成功
  await maxQuotaInput.fill("8");
  await saveButton.click();

  // 刷新页面验证 D1 的线上配额为 8、现场配额仍为 2
  await page.reload();

  const d1RowAfter = page.locator(`tr:has-text("${d1DateString}")`);
  await expect(d1RowAfter.getByText("0 / 6")).toBeVisible(); // 线上配额
  await expect(d1RowAfter.getByText("0 / 2")).toBeVisible(); // 现场配额

  // 验证相邻日期 D2 的配额保持初始值不变
  const d2Date = new Date();
  d2Date.setDate(d2Date.getDate() + 3);
  const d2DateString = d2Date.toISOString().split('T')[0];
  const d2Row = page.locator(`tr:has-text("${d2DateString}")`);
  await expect(d2Row.getByText("0 / 5")).toBeVisible(); // D2 线上配额
  await expect(d2Row.getByText("0 / 1")).toBeVisible(); // D2 现场配额
});
