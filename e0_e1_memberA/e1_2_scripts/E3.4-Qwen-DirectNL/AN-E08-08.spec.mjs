import { test, expect } from "../../../shared/fixture.mjs";

test("公告状态机：草稿 → 提交审核 → 审核发布 → 撤回回草稿", async ({ openSession }) => {
  // 会话 1：创建人 depot_admin_creator 登录
  const page1 = await openSession("depot_admin_creator", "/#/config/announcement");

  // 找到目标公告：V05夏粮小麦收购草稿通知
  const targetTitle = "V05夏粮小麦收购草稿通知";
  const row = page1.locator(`text=${targetTitle}`).locator("xpath=..").locator("xpath=..");
  const statusCell = row.locator("css=[class*='el-table__cell'] >> nth=4");
  const actionCell = row.locator("css=[class*='el-table__cell'] >> nth=9");

  // 验证初始状态为「草稿」
  await expect(statusCell).toContainText("草稿");

  // 验证存在「编辑」和「提交审核」按钮
  await expect(actionCell.getByRole("button", { name: "编辑" })).toBeVisible();
  await expect(actionCell.getByRole("button", { name: "提交审核" })).toBeVisible();

  // 点击「提交审核」
  await actionCell.getByRole("button", { name: "提交审核" }).click();

  // 刷新页面验证状态变为「待审核」
  await page1.reload();
  await expect(statusCell).toContainText("待审核");

  // 验证「编辑」和「撤回」按钮不可见
  await expect(actionCell.getByRole("button", { name: "编辑" })).not.toBeVisible();
  await expect(actionCell.getByRole("button", { name: "撤回" })).not.toBeVisible();

  // 会话 2：审核员 city_admin_reviewer 登录
  const page2 = await openSession("city_admin_reviewer", "/#/config/announcement");

  // 在新会话中再次查找同一行
  const row2 = page2.locator(`text=${targetTitle}`).locator("xpath=..").locator("xpath=..");
  const statusCell2 = row2.locator("css=[class*='el-table__cell'] >> nth=4");
  const actionCell2 = row2.locator("css=[class*='el-table__cell'] >> nth=9");

  // 验证状态为「待审核」
  await expect(statusCell2).toContainText("待审核");

  // 点击「通过」按钮（模拟审核通过）
  await actionCell2.getByRole("button", { name: "通过" }).click();

  // 回到会话 1 刷新页面
  await page1.reload();

  // 验证状态变为「已发布」
  await expect(statusCell).toContainText("已发布");

  // 验证「编辑」按钮隐藏
  await expect(actionCell.getByRole("button", { name: "编辑" })).not.toBeVisible();

  // 验证「撤回」按钮出现
  await expect(actionCell.getByRole("button", { name: "撤回" })).toBeVisible();

  // 点击「撤回」按钮
  await actionCell.getByRole("button", { name: "撤回" }).click();

  // 刷新页面验证状态回到「草稿」
  await page1.reload();
  await expect(statusCell).toContainText("草稿");

  // 验证「编辑」和「提交审核」按钮重新出现
  await expect(actionCell.getByRole("button", { name: "编辑" })).toBeVisible();
  await expect(actionCell.getByRole("button", { name: "提交审核" })).toBeVisible();
});
