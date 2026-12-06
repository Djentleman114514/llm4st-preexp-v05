import { test, expect } from "../../../shared/fixture.mjs";

test("创建人不能审核自己创建的公告，跨角色审批后状态变为已发布", async ({ openSession }) => {
  const creatorPage = await openSession("depot_admin_creator", "/#/config/announcement");

  const creatorRow = creatorPage
    .locator(".el-table__body-wrapper tbody tr")
    .filter({ hasText: "V05-E14 测试公告" });

  await expect(creatorRow).toHaveCount(1);
  await expect(creatorRow.locator(".el-tag__content").first()).toHaveText("草稿");
  await expect(creatorRow.getByRole("button", { name: "详情" })).toBeVisible();
  await expect(creatorRow.getByRole("button", { name: "编辑" })).toBeVisible();
  await expect(creatorRow.getByRole("button", { name: "提交审核" })).toBeVisible();
  await expect(creatorRow.getByRole("button", { name: "删除" })).toBeVisible();

  await creatorRow.getByRole("button", { name: "提交审核" }).click();
  const confirmBox = creatorPage.locator(".el-message-box");
  await expect(confirmBox).toBeVisible();
  await confirmBox.getByRole("button", { name: "确定" }).click();

  await creatorPage.reload();
  const creatorRowAfterSubmit = creatorPage
    .locator(".el-table__body-wrapper tbody tr")
    .filter({ hasText: "V05-E14 测试公告" });
  await expect(creatorRowAfterSubmit).toHaveCount(1);
  await expect(creatorRowAfterSubmit.locator(".el-tag__content").first()).toHaveText("待审核");
  await expect(creatorRowAfterSubmit.getByText("待他人审核")).toBeVisible();
  await expect(creatorRowAfterSubmit.getByRole("button", { name: "详情" })).toBeVisible();
  await expect(creatorRowAfterSubmit.getByRole("button", { name: "删除" })).toBeVisible();
  await expect(creatorRowAfterSubmit.getByRole("button", { name: "通过" })).toHaveCount(0);
  await expect(creatorRowAfterSubmit.getByRole("button", { name: "驳回" })).toHaveCount(0);

  const reviewerPage = await openSession("city_admin_reviewer", "/#/config/announcement");

  const reviewerRow = reviewerPage
    .locator(".el-table__body-wrapper tbody tr")
    .filter({ hasText: "V05-E14 测试公告" });
  await expect(reviewerRow).toHaveCount(1);
  await expect(reviewerRow.locator(".el-tag__content").first()).toHaveText("待审核");
  await expect(reviewerRow.locator("td").nth(7)).toHaveText("13900000005");
  await expect(reviewerRow.getByRole("button", { name: "通过" })).toBeVisible();

  await reviewerRow.getByRole("button", { name: "通过" }).click();
  const reviewerConfirm = reviewerPage.locator(".el-message-box");
  await expect(reviewerConfirm).toBeVisible();
  await reviewerConfirm.getByRole("button", { name: "确定" }).click();

  const reviewerRowAfterApprove = reviewerPage
    .locator(".el-table__body-wrapper tbody tr")
    .filter({ hasText: "V05-E14 测试公告" });
  await expect(reviewerRowAfterApprove.locator(".el-tag__content").first()).toHaveText("已发布");

  await reviewerPage.reload();
  const reviewerRowAfterReload = reviewerPage
    .locator(".el-table__body-wrapper tbody tr")
    .filter({ hasText: "V05-E14 测试公告" });
  await expect(reviewerRowAfterReload).toHaveCount(1);
  await expect(reviewerRowAfterReload.locator(".el-tag__content").first()).toHaveText("已发布");

  await creatorPage.reload();
  const creatorRowFinal = creatorPage
    .locator(".el-table__body-wrapper tbody tr")
    .filter({ hasText: "V05-E14 测试公告" });
  await expect(creatorRowFinal).toHaveCount(1);
  await expect(creatorRowFinal.locator(".el-tag__content").first()).toHaveText("已发布");
  await expect(creatorRowFinal.getByText("待他人审核")).toHaveCount(0);
  await expect(creatorRowFinal.getByRole("button", { name: "通过" })).toHaveCount(0);
  await expect(creatorRowFinal.getByRole("button", { name: "驳回" })).toHaveCount(0);
});
