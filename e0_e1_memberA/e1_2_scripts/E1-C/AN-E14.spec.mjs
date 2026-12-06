import { test, expect } from "../../../shared/fixture.mjs";

const TITLE = "V05-E14 测试公告";

function rowByTitle(page, title) {
  return page.locator(".el-table__body-wrapper tbody tr").filter({ hasText: title });
}

test("创建人不能审核自己提交的公告，跨角色审核后状态变为已发布", async ({ openSession }) => {
  const creatorPage = await openSession("depot_admin_creator", "/#/config/announcement");

  const creatorRow = rowByTitle(creatorPage, TITLE);
  await expect(creatorRow).toHaveCount(1);
  await expect(creatorRow).toContainText("草稿");

  await creatorRow.getByRole("button", { name: "提交审核" }).click();

  await creatorPage.reload();
  const creatorRowAfterSubmit = rowByTitle(creatorPage, TITLE);
  await expect(creatorRowAfterSubmit).toHaveCount(1);
  await expect(creatorRowAfterSubmit).toContainText("待审核");
  await expect(creatorRowAfterSubmit).toContainText("待他人审核");
  await expect(creatorRowAfterSubmit.getByRole("button", { name: "通过" })).toHaveCount(0);
  await expect(creatorRowAfterSubmit.getByRole("button", { name: "驳回" })).toHaveCount(0);

  const reviewerPage = await openSession("city_admin_reviewer", "/#/config/announcement");

  const reviewerRow = rowByTitle(reviewerPage, TITLE);
  await expect(reviewerRow).toHaveCount(1);
  await expect(reviewerRow).toContainText("待审核");

  await reviewerRow.getByRole("button", { name: "通过" }).click();
  const confirmDialog = reviewerPage.locator(".el-message-box");
  await expect(confirmDialog).toBeVisible();
  await confirmDialog.getByRole("button", { name: "确定" }).click();

  await reviewerPage.reload();
  const reviewerRowAfter = rowByTitle(reviewerPage, TITLE);
  await expect(reviewerRowAfter).toHaveCount(1);
  await expect(reviewerRowAfter).toContainText("已发布");

  await creatorPage.reload();
  const creatorRowAfter = rowByTitle(creatorPage, TITLE);
  await expect(creatorRowAfter).toHaveCount(1);
  await expect(creatorRowAfter).toContainText("已发布");
});
