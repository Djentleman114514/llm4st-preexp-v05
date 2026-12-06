import { test, expect } from "../../../shared/fixture.mjs";

const ANNOUNCEMENT_TITLE = "V05-E14 测试公告";

function announcementRow(page) {
  return page.locator(".el-table__body-wrapper tbody tr", {
    hasText: ANNOUNCEMENT_TITLE,
  });
}

test("创建人不能审核自己创建的公告，跨角色审核通过后状态变为已发布", async ({
  openSession,
}) => {
  // 会话 1：创建人（同时具管理与审核权限）
  const creatorPage = await openSession("depot_admin_creator", "/#/config/announcement");

  const creatorRow = announcementRow(creatorPage);
  await expect(creatorRow).toHaveCount(1);
  await expect(creatorRow).toContainText("草稿");

  // U1：点击「提交审核」
  await creatorRow.getByRole("button", { name: "提交审核" }).click();
  await expect(creatorRow).toContainText("待审核");

  // U2：刷新后创建人视角不出现「通过」「驳回」，显示「待他人审核」
  await creatorPage.reload();
  const creatorRowAfterReload = announcementRow(creatorPage);
  await expect(creatorRowAfterReload).toHaveCount(1);
  await expect(creatorRowAfterReload).toContainText("待审核");
  await expect(creatorRowAfterReload.getByRole("button", { name: "通过" })).toHaveCount(0);
  await expect(creatorRowAfterReload.getByRole("button", { name: "驳回" })).toHaveCount(0);
  await expect(creatorRowAfterReload).toContainText("待他人审核");

  // 会话 2：另一审核员
  const reviewerPage = await openSession("city_admin_reviewer", "/#/config/announcement");

  const reviewerRow = announcementRow(reviewerPage);
  await expect(reviewerRow).toHaveCount(1);
  await expect(reviewerRow).toContainText("待审核");

  // U3：审核员点击「通过」并确认
  await reviewerRow.getByRole("button", { name: "通过" }).click();
  const confirmButton = reviewerPage
    .locator(".el-message-box")
    .getByRole("button", { name: "确定" });
  if (await confirmButton.count()) {
    await confirmButton.click();
  }
  await expect(announcementRow(reviewerPage)).toContainText("已发布");

  // U4：审核员刷新后仍为「已发布」
  await reviewerPage.reload();
  const reviewerRowAfterReload = announcementRow(reviewerPage);
  await expect(reviewerRowAfterReload).toHaveCount(1);
  await expect(reviewerRowAfterReload).toContainText("已发布");

  // U5：创建人会话刷新后状态变为「已发布」
  await creatorPage.reload();
  const creatorRowFinal = announcementRow(creatorPage);
  await expect(creatorRowFinal).toHaveCount(1);
  await expect(creatorRowFinal).toContainText("已发布");
});
