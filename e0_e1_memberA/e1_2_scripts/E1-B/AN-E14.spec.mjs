import { test, expect } from "../../../shared/fixture.mjs";

const ROUTE = "/#/config/announcement";
const TITLE = "V05-E14 测试公告";

function rowOf(page) {
  return page.locator(".el-table__body-wrapper tbody tr", { hasText: TITLE });
}

test("创建人不能审核自己创建的公告，跨角色审核后状态变为已发布", async ({ openSession }) => {
  const creatorPage = await openSession("depot_admin_creator", ROUTE);

  const creatorRow = rowOf(creatorPage);
  await expect(creatorRow).toHaveCount(1);
  await expect(creatorRow).toContainText("草稿");

  await creatorRow.getByRole("button", { name: "提交审核" }).click();
  await expect(creatorRow).toContainText("待审核");

  await creatorPage.reload();
  const creatorRowAfterReload = rowOf(creatorPage);
  await expect(creatorRowAfterReload).toHaveCount(1);
  await expect(creatorRowAfterReload).toContainText("待审核");
  await expect(creatorRowAfterReload.getByRole("button", { name: "详情" })).toBeVisible();
  await expect(creatorRowAfterReload.getByRole("button", { name: "删除" })).toBeVisible();
  await expect(creatorRowAfterReload.getByText("待他人审核")).toBeVisible();
  await expect(creatorRowAfterReload.getByRole("button", { name: "通过" })).toHaveCount(0);
  await expect(creatorRowAfterReload.getByRole("button", { name: "驳回" })).toHaveCount(0);

  const reviewerPage = await openSession("city_admin_reviewer", ROUTE);
  const reviewerRow = rowOf(reviewerPage);
  await expect(reviewerRow).toHaveCount(1);
  await expect(reviewerRow).toContainText("待审核");

  await reviewerRow.getByRole("button", { name: "通过" }).click();
  const confirmBox = reviewerPage.locator(".el-message-box");
  await expect(confirmBox).toBeVisible();
  await confirmBox.getByRole("button", { name: "确定" }).click();
  await expect(reviewerRow).toContainText("已发布");

  await reviewerPage.reload();
  const reviewerRowAfterReload = rowOf(reviewerPage);
  await expect(reviewerRowAfterReload).toHaveCount(1);
  await expect(reviewerRowAfterReload).toContainText("已发布");

  await creatorPage.reload();
  const creatorRowFinal = rowOf(creatorPage);
  await expect(creatorRowFinal).toHaveCount(1);
  await expect(creatorRowFinal).toContainText("已发布");
  await expect(creatorRowFinal.getByText("待他人审核")).toHaveCount(0);
});
