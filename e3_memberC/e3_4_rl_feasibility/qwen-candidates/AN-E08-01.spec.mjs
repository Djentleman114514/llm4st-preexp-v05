import { test, expect } from "../../../shared/fixture.mjs";

test("公告状态机：草稿 → 提交审核 → 审核发布 → 撤回回草稿", async ({ openSession }) => {
  // 会话 1：创建人 depot_admin_creator 登录
  const page1 = await openSession("depot_admin_creator", "/#/config/announcement");
  
  // 确认目标公告初始为「草稿」且可见「编辑」与「提交审核」按钮
  const targetRow = page1.getByText("V05收储点冬季库容维护通知").locator("..").locator("..");
  await expect(targetRow.getByText("草稿")).toBeVisible();
  await expect(targetRow.getByRole("button", { name: "编辑" })).toBeVisible();
  await expect(targetRow.getByRole("button", { name: "提交审核" })).toBeVisible();

  // 点击「提交审核」
  await targetRow.getByRole("button", { name: "提交审核" }).click();

  // 刷新验证变为「待审核」且编辑/撤回按钮均不可见
  await page1.reload();
  await expect(targetRow.getByText("待审核")).toBeVisible();
  await expect(targetRow.getByRole("button", { name: "编辑" })).not.toBeVisible();
  await expect(targetRow.getByRole("button", { name: "撤回" })).not.toBeVisible();

  // 会话 2：审核员 city_admin_reviewer 登录
  const page2 = await openSession("city_admin_reviewer", "/#/config/announcement");

  // 在待审核列表中找到该公告并点击「通过」确认发布
  const targetRow2 = page2.getByText("V05收储点冬季库容维护通知").locator("..").locator("..");
  await expect(targetRow2.getByText("待审核")).toBeVisible();
  await targetRow2.getByRole("button", { name: "详情" }).click();

  // 点击“通过”按钮（假设在详情页有此按钮）
  await page2.getByRole("button", { name: "通过" }).click();

  // 回到会话 1 刷新，验证状态变为「已发布」、编辑按钮隐藏且出现「撤回」按钮
  await page1.reload();
  await expect(targetRow.getByText("已发布")).toBeVisible();
  await expect(targetRow.getByRole("button", { name: "编辑" })).not.toBeVisible();
  await expect(targetRow.getByRole("button", { name: "撤回" })).toBeVisible();

  // 再由会话 1 点击「撤回」并刷新，验证状态回到「草稿」且重新恢复「编辑」与「提交审核」按钮
  await targetRow.getByRole("button", { name: "撤回" }).click();
  await page1.reload();
  await expect(targetRow.getByText("草稿")).toBeVisible();
  await expect(targetRow.getByRole("button", { name: "编辑" })).toBeVisible();
  await expect(targetRow.getByRole("button", { name: "提交审核" })).toBeVisible();
});
