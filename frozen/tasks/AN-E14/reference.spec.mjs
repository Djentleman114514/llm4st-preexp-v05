import { test, expect } from "../../../shared/fixture.mjs";

// AN-E14（eval）：公告「创建人不能自审」与跨角色审批。
// 金标 U1：创建人（同时有 manage + review 权限）提交自己的草稿 -> 状态待审核，且不出现通过/驳回按钮。
// 金标 U2：另一会话的审核人审核通过 -> 双会话刷新后均显示「已发布」（时序依赖 D1）。
// 口径说明：后端 `_check_scope_permission` 限定「市级管理员只能操作全市公告、收储点管理员只能操作收储点公告」，
// 因此能审「收储点」公告的只有另一名同库点管理员；本脚本用同库点两个账号，账号键名沿用任务表的
// depot_admin_creator / city_admin_reviewer，实际后端角色都是 depot_admin。
// 种子：V05-E14 测试公告（draft，创建人 13900000005）。

const TITLE = "V05-E14 测试公告";
const rows = page => page.locator(".el-table__body-wrapper tbody tr");
const rowOf = page => rows(page).filter({ hasText: TITLE }).first();

test("AN-E14 creator cannot self-review and another depot admin can approve", async ({ openSession }) => {
  // 会话 1：创建人提交自己的草稿
  const creator = await openSession("depot_admin_creator", "/#/config/announcement");
  const creatorRow = rowOf(creator);
  await expect(creatorRow).toContainText("草稿");
  await creatorRow.getByRole("button", { name: "提交审核" }).click();
  await creator.locator(".el-message-box").getByRole("button", { name: "确定" }).click();

  await expect(rowOf(creator)).toContainText("待审核");
  // 创建人不能审自己的：通过/驳回不出现，只显示「待他人审核」
  await expect(rowOf(creator)).toContainText("待他人审核");
  await expect(rowOf(creator).getByRole("button", { name: "通过" })).toHaveCount(0);
  await expect(rowOf(creator).getByRole("button", { name: "驳回" })).toHaveCount(0);

  // 会话 2：城市管理员审核通过
  const reviewer = await openSession("city_admin_reviewer", "/#/config/announcement");
  const reviewRow = rowOf(reviewer);
  await expect(reviewRow).toContainText("待审核");
  await reviewRow.getByRole("button", { name: "通过" }).click();
  const approveBox = reviewer.locator(".el-message-box");
  if (await approveBox.count()) await approveBox.getByRole("button", { name: "确定" }).click();

  // 双会话刷新后状态一致
  await creator.reload();
  await expect(rowOf(creator)).toContainText("已发布");
  await reviewer.reload();
  await expect(rowOf(reviewer)).toContainText("已发布");
});
