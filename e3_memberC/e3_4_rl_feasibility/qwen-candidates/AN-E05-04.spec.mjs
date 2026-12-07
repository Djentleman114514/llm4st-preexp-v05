import { test, expect } from "../../../shared/fixture.mjs";

test("编辑放号计划并验证配额修改逻辑", async ({ openSession }) => {
  const page = await openSession("depot_admin", "/#/booking/quota");

  // 定位日期 D1（今天+2天）的放号计划，预期为 2026-12-08
  const d1DateCell = page.getByText("2026-12-08").first();
  await expect(d1DateCell).toBeVisible();

  // 点击「编辑」按钮
  const editButton = page.getByRole("button", { name: "编辑" }).nth(1); // 第二个编辑按钮对应 D1
  await editButton.click();

  // 验证弹窗标题
  await expect(page.getByRole("heading", { name: "编辑 2026-12-08 的放号" })).toBeVisible();

  // 获取当前线上配额合计（初始值为 6）
  const initialOnlineQuota = page.getByText("线上配额（已用/总量） 0 / 6");
  await expect(initialOnlineQuota).toBeVisible();

  // 尝试将线上配额改为 14（超出限制）
  const onlineSpinButton = page.locator("spinbutton").nth(1); // 第二个 spinbutton 是线上配额
  await onlineSpinButton.fill("14");

  // 点击保存，应该被拒绝
  const saveButton = page.getByRole("button", { name: "确定" });
  await saveButton.click();

  // 验证提示信息（假设提示内容包含“超出”或类似关键词）
  await expect(page.getByText(/超出|超过/i)).toBeVisible();

  // 将线上配额改回 8
  await onlineSpinButton.fill("8");

  // 再次点击保存，应该成功
  await saveButton.click();

  // 刷新页面
  await page.reload();

  // 验证 D1 的线上配额为 8、现场配额仍为 2
  const d1Row = page.getByText("2026-12-08").first().locator("..").locator("..");
  const d1OnlineCell = d1Row.getByText("0 / 8");
  const d1OnsiteCell = d1Row.getByText("0 / 2");
  await expect(d1OnlineCell).toBeVisible();
  await expect(d1OnsiteCell).toBeVisible();

  // 验证相邻日期 D2（2026-12-09）的配额保持初始值不变
  const d2Row = page.getByText("2026-12-09").first().locator("..").locator("..");
  const d2OnlineCell = d2Row.getByText("0 / 5");
  const d2OnsiteCell = d2Row.getByText("0 / 1");
  await expect(d2OnlineCell).toBeVisible();
  await expect(d2OnsiteCell).toBeVisible();
});
