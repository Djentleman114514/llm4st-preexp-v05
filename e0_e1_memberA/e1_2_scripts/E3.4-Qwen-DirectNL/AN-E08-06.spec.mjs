import { test, expect } from "../../../shared/fixture.mjs";

test("公告状态机：草稿 → 提交审核 → 审核发布 → 撤回回草稿", async ({ openSession }) => {
  // 会话 1：创建人 depot_admin_creator 登录
  const page1 = await openSession("depot_admin_creator", "/#/config/announcement");

  // 找到目标公告：V05夏粮小麦收购草稿通知
  const targetRow = page1.locator("table tbody tr").filter({ hasText: "V05夏粮小麦收购草稿通知" });
  await expect(targetRow).toBeVisible();

  // 验证初始状态为「草稿」
  const statusCell = targetRow.locator("td").nth(4);
  await expect(statusCell).toContainText("草稿");

  // 验证存在「编辑」和「提交审核」按钮
  const editButton = targetRow.locator("button", { hasText: "编辑" });
  const submitButton = targetRow.locator("button", { hasText: "提交审核" });
  await expect(editButton).toBeVisible();
  await expect(submitButton).toBeVisible();

  // 点击「提交审核」
  await submitButton.click();

  // 刷新页面验证状态变为「待审核」
  await page1.reload();
  await expect(statusCell).toContainText("待审核");

  // 验证「编辑」和「撤回」按钮不可见
  await expect(editButton).not.toBeVisible();
  const withdrawButton = targetRow.locator("button", { hasText: "撤回" });
  await expect(withdrawButton).not.toBeVisible();

  // 会话 2：审核员 city_admin_reviewer 登录
  const page2 = await openSession("city_admin_reviewer", "/#/config/announcement");

  // 在会话2中找到同一公告并点击「通过」
  const targetRow2 = page2.locator("table tbody tr").filter({ hasText: "V05夏粮小麦收购草稿通知" });
  await expect(targetRow2).toBeVisible();

  // 点击「通过」（假设为“通过”按钮，实际应根据UI确定）
  const passButton = targetRow2.locator("button", { hasText: "通过" }).first(); // 假设第一个是通过按钮
  if (await passButton.isVisible()) {
    await passButton.click();
  }

  // 回到会话 1 刷新，验证状态变为「已发布」
  await page1.reload();
  await expect(statusCell).toContainText("已发布");

  // 验证「编辑」按钮隐藏，出现「撤回」按钮
  await expect(editButton).not.toBeVisible();
  await expect(withdrawButton).toBeVisible();

  // 点击「撤回」
  await withdrawButton.click();

  // 刷新验证状态回到「草稿」
  await page1.reload();
  await expect(statusCell).toContainText("草稿");

  // 验证恢复「编辑」和「提交审核」按钮
  await expect(editButton).toBeVisible();
  await expect(submitButton).toBeVisible();
});
