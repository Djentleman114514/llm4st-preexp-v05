import { test, expect } from "../../../shared/fixture.mjs";

test("公告状态机：草稿 → 提交审核 → 审核发布 → 撤回回草稿", async ({ openSession }) => {
  // 会话 1：创建人 depot_admin_creator 登录
  const page1 = await openSession("depot_admin_creator", "/#/config/announcement");
  
  // 定位到目标公告：V05收储点冬季库容维护通知
  const targetRow = page1.locator('table tbody tr').filter({ hasText: 'V05收储点冬季库容维护通知' });
  await expect(targetRow).toBeVisible();

  // 验证初始状态为「草稿」
  await expect(targetRow.locator('td').nth(4)).toContainText('草稿');

  // 验证存在「编辑」和「提交审核」按钮
  await expect(targetRow.locator('button', { hasText: '编辑' })).toBeVisible();
  await expect(targetRow.locator('button', { hasText: '提交审核' })).toBeVisible();

  // 点击「提交审核」
  await targetRow.locator('button', { hasText: '提交审核' }).click();

  // 刷新页面验证状态变为「待审核」
  await page1.reload();
  await expect(targetRow.locator('td').nth(4)).toContainText('待审核');

  // 验证「编辑」和「撤回」按钮不可见
  await expect(targetRow.locator('button', { hasText: '编辑' })).not.toBeVisible();
  await expect(targetRow.locator('button', { hasText: '撤回' })).not.toBeVisible();

  // 会话 2：审核员 city_admin_reviewer 登录
  const page2 = await openSession("city_admin_reviewer", "/#/config/announcement");

  // 再次定位到同一公告
  const targetRow2 = page2.locator('table tbody tr').filter({ hasText: 'V05收储点冬季库容维护通知' });
  await expect(targetRow2).toBeVisible();

  // 点击「通过」按钮（假设为“通过”按钮）
  const actionButtons2 = targetRow2.locator('.cell button');
  const passButton = actionButtons2.filter({ hasText: '通过' });
  await expect(passButton).toBeVisible();
  await passButton.click();

  // 回到会话 1 刷新
  await page1.reload();

  // 验证状态变为「已发布」
  await expect(targetRow.locator('td').nth(4)).toContainText('已发布');

  // 验证「编辑」按钮隐藏
  await expect(targetRow.locator('button', { hasText: '编辑' })).not.toBeVisible();

  // 验证出现「撤回」按钮
  await expect(targetRow.locator('button', { hasText: '撤回' })).toBeVisible();

  // 点击「撤回」按钮
  await targetRow.locator('button', { hasText: '撤回' }).click();

  // 刷新验证状态回到「草稿」
  await page1.reload();
  await expect(targetRow.locator('td').nth(4)).toContainText('草稿');

  // 验证重新出现「编辑」和「提交审核」按钮
  await expect(targetRow.locator('button', { hasText: '编辑' })).toBeVisible();
  await expect(targetRow.locator('button', { hasText: '提交审核' })).toBeVisible();
});
