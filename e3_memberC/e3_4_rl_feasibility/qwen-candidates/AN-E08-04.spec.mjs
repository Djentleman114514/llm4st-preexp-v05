import { test, expect } from "../../../shared/fixture.mjs";

test("公告状态机：草稿 → 提交审核 → 审核发布 → 撤回回草稿", async ({ openSession }) => {
  // 会话 1：创建人 depot_admin_creator 登录
  const page1 = await openSession("depot_admin_creator", "/#/config/announcement");
  
  // 找到目标公告（假设是第一个草稿公告）
  const firstDraftRow = page1.locator(".el-table__body tbody tr").first();
  const announcementTitle = await firstDraftRow.locator("td:nth-child(1) .el-link__inner").textContent();

  // 验证初始状态为「草稿」
  await expect(firstDraftRow.locator("td:nth-child(5) .el-tag__content")).toHaveText("草稿");

  // 验证存在「编辑」和「提交审核」按钮
  await expect(firstDraftRow.locator("button >> text=编辑")).toBeVisible();
  await expect(firstDraftRow.locator("button >> text=提交审核")).toBeVisible();

  // 点击「提交审核」
  await firstDraftRow.locator("button >> text=提交审核").click();

  // 刷新页面验证状态变为「待审核」
  await page1.reload();
  await expect(firstDraftRow.locator("td:nth-child(5) .el-tag__content")).toHaveText("待审核");

  // 验证「编辑」和「撤回」按钮不可见
  await expect(firstDraftRow.locator("button >> text=编辑")).not.toBeVisible();
  await expect(firstDraftRow.locator("button >> text=撤回")).not.toBeVisible();

  // 会话 2：审核员 city_admin_reviewer 登录
  const page2 = await openSession("city_admin_reviewer", "/#/config/announcement");

  // 刷新页面确保数据同步
  await page2.reload();

  // 找到同一公告并验证其状态为「待审核」
  const targetRowInReviewPage = page2.locator(".el-table__body tbody tr").filter({ hasText: announcementTitle });
  await expect(targetRowInReviewPage.locator("td:nth-child(5) .el-tag__content")).toHaveText("待审核");

  // 点击「通过」按钮（假设为第二个按钮，即“通过”）
  const actionButtons = targetRowInReviewPage.locator(".cell button");
  await actionButtons.nth(1).click(); // 假设第二个按钮是“通过”

  // 刷新页面验证状态变为「已发布」
  await page2.reload();
  await expect(targetRowInReviewPage.locator("td:nth-child(5) .el-tag__content")).toHaveText("已发布");

  // 回到会话 1 并刷新
  await page1.bringToFront();
  await page1.reload();

  // 验证状态变为「已发布」
  await expect(firstDraftRow.locator("td:nth-child(5) .el-tag__content")).toHaveText("已发布");

  // 验证「编辑」按钮隐藏
  await expect(firstDraftRow.locator("button >> text=编辑")).not.toBeVisible();

  // 验证出现「撤回」按钮
  await expect(firstDraftRow.locator("button >> text=撤回")).toBeVisible();

  // 点击「撤回」按钮
  await firstDraftRow.locator("button >> text=撤回").click();

  // 刷新页面验证状态回到「草稿」
  await page1.reload();
  await expect(firstDraftRow.locator("td:nth-child(5) .el-tag__content")).toHaveText("草稿");

  // 验证重新出现「编辑」和「提交审核」按钮
  await expect(firstDraftRow.locator("button >> text=编辑")).toBeVisible();
  await expect(firstDraftRow.locator("button >> text=提交审核")).toBeVisible();
});
