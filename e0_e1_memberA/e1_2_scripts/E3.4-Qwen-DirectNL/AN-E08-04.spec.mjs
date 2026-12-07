import { test, expect } from "../../../shared/fixture.mjs";

test("公告状态机：草稿 → 提交审核 → 审核发布 → 撤回回草稿", async ({ openSession }) => {
  // 会话 1：创建人 depot_admin_creator 登录
  const page1 = await openSession("depot_admin_creator", "/#/config/announcement");
  
  // 会话 2：审核员 city_admin_reviewer 登录
  const page2 = await openSession("city_admin_reviewer", "/#/config/announcement");

  // 查找目标公告 V05夏粮小麦收购草稿通知
  const targetTitle = "V05夏粮小麦收购草稿通知";
  const row = page1.getByText(targetTitle).locator("..").locator("..");
  
  // 验证初始状态为「草稿」且可见「编辑」与「提交审核」按钮
  await expect(row.getByText("草稿")).toBeVisible();
  await expect(row.getByRole("button", { name: "编辑" })).toBeVisible();
  await expect(row.getByRole("button", { name: "提交审核" })).toBeVisible();
  
  // 点击「提交审核」
  await row.getByRole("button", { name: "提交审核" }).click();
  
  // 刷新页面验证状态变为「待审核」
  await page1.reload();
  await expect(row.getByText("待审核")).toBeVisible();
  
  // 验证编辑和撤回按钮不可见
  await expect(row.getByRole("button", { name: "编辑" })).not.toBeVisible();
  await expect(row.getByRole("button", { name: "撤回" })).not.toBeVisible();
  
  // 会话 2：审核员登录后点击「通过」确认发布
  await page2.reload();
  await expect(row.getByText("待审核")).toBeVisible();
  await row.getByRole("button", { name: "详情" }).click();
  await page2.getByRole("button", { name: "通过" }).click();
  
  // 回到会话 1 刷新，验证状态变为「已发布」
  await page1.reload();
  await expect(row.getByText("已发布")).toBeVisible();
  
  // 验证编辑按钮隐藏且出现「撤回」按钮
  await expect(row.getByRole("button", { name: "编辑" })).not.toBeVisible();
  await expect(row.getByRole("button", { name: "撤回" })).toBeVisible();
  
  // 点击「撤回」
  await row.getByRole("button", { name: "撤回" }).click();
  
  // 刷新验证状态回到「草稿」
  await page1.reload();
  await expect(row.getByText("草稿")).toBeVisible();
  
  // 验证重新恢复「编辑」与「提交审核」按钮
  await expect(row.getByRole("button", { name: "编辑" })).toBeVisible();
  await expect(row.getByRole("button", { name: "提交审核" })).toBeVisible();
});
