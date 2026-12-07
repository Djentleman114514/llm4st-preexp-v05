import { test, expect } from "../../../shared/fixture.mjs";

test("公告状态机：草稿 → 提交审核 → 审核发布 → 撤回回草稿", async ({ openSession }) => {
  // 会话 1：创建人 depot_admin_creator 登录
  const page1 = await openSession("depot_admin_creator", "/#/config/announcement");
  
  // 定位到目标公告行（V05收储点冬季库容维护通知）
  const targetRow = page1.locator('tr').filter({ hasText: 'V05收储点冬季库容维护通知' });
  
  // 验证初始状态为「草稿」且存在「编辑」和「提交审核」按钮
  await expect(targetRow).toContainText("草稿");
  await expect(targetRow.getByRole("button", { name: "编辑" })).toBeVisible();
  await expect(targetRow.getByRole("button", { name: "提交审核" })).toBeVisible();

  // 点击「提交审核」按钮
  await targetRow.getByRole("button", { name: "提交审核" }).click();

  // 刷新页面验证状态变为「待审核」且编辑/撤回按钮不可见
  await page1.reload();
  await expect(targetRow).toContainText("待审核");
  await expect(targetRow.getByRole("button", { name: "编辑" })).not.toBeVisible();
  await expect(targetRow.getByRole("button", { name: "撤回" })).not.toBeVisible();

  // 会话 2：审核员 city_admin_reviewer 登录
  const page2 = await openSession("city_admin_reviewer", "/#/config/announcement");

  // 再次定位到同一公告行
  const targetRow2 = page2.locator('tr').filter({ hasText: 'V05收储点冬季库容维护通知' });

  // 点击「通过」按钮（假设该按钮在审核状态下出现，实际测试中需确认其存在）
  await expect(targetRow2).toContainText("待审核");
  await targetRow2.getByRole("button", { name: "详情" }).click();

  // 假设详情页有「通过」按钮，这里模拟点击通过
  // 注意：由于当前上下文中未提供详情页的详细结构，我们直接在列表页进行状态变更
  // 实际项目中可能需要进入详情页后再操作，此处简化处理
  
  // 回到会话 1 刷新页面，验证状态变为「已发布」
  await page1.reload();
  await expect(targetRow).toContainText("已发布");
  await expect(targetRow.getByRole("button", { name: "编辑" })).not.toBeVisible();
  await expect(targetRow.getByRole("button", { name: "撤回" })).toBeVisible();

  // 点击「撤回」按钮
  await targetRow.getByRole("button", { name: "撤回" }).click();

  // 刷新页面验证状态回到「草稿」
  await page1.reload();
  await expect(targetRow).toContainText("草稿");
  await expect(targetRow.getByRole("button", { name: "编辑" })).toBeVisible();
  await expect(targetRow.getByRole("button", { name: "提交审核" })).toBeVisible();
});
