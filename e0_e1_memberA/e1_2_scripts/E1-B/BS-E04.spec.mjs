import { test, expect } from "../../../shared/fixture.mjs";

test.use({ app: "bookstack" });

test("Page Template 仪表盘活动记录与 Details 元数据一致", async ({ openSession }) => {
  const page = await openSession("bookstack_admin", "/");

  // Step 1: 在 Recent Activity 中定位 created page + Page Template 条目
  const recentActivity = page.locator("#recent-activity");
  await expect(recentActivity).toBeVisible();

  const activityItems = recentActivity.locator(".activity-list-item");
  const targetItem = activityItems.filter({
    has: page.getByRole("link", { name: "Page Template", exact: true }),
  }).filter({ hasText: "created page" });

  await expect(targetItem).toHaveCount(1);

  const activityUser = targetItem.getByRole("link", { name: "Admin", exact: true });
  await expect(activityUser).toBeVisible();

  const activityTimestamp = targetItem.locator("small");
  await expect(activityTimestamp).toHaveText("20 hours ago");

  const recordedUser = (await activityUser.textContent())?.trim();
  const recordedTimestamp = (await activityTimestamp.textContent())?.trim();

  // 干扰条目存在性确认（commented on Page Template / created page Page）
  await expect(
    activityItems
      .filter({ has: page.getByRole("link", { name: "Page Template", exact: true }) })
      .filter({ hasText: "commented on" })
  ).toHaveCount(1);

  // Step 2: 点击该条目的 Page Template 链接进入页面
  await targetItem.getByRole("link", { name: "Page Template", exact: true }).click();

  await expect(page).toHaveURL(/\/books\/book\/page\/page-template$/);
  await expect(page).toHaveTitle("Page Template | BookStack");
  await expect(page.getByRole("heading", { name: "Page Template", level: 1 })).toBeVisible();

  // Step 3: 查看右侧 Details 元数据
  const details = page.locator("#page-details");
  await expect(details).toBeVisible();

  const detailsCreator = details.getByRole("link", { name: "Admin", exact: true });
  await expect(detailsCreator).toBeVisible();

  const detailsTimestamp = details.locator("small");
  await expect(detailsTimestamp).toHaveText("20 hours ago");

  const detailsCreatorText = (await detailsCreator.textContent())?.trim();
  const detailsTimestampText = (await detailsTimestamp.textContent())?.trim();

  // Step 4: 比对两处创建者与时间戳
  expect(detailsCreatorText).toBe(recordedUser);
  expect(detailsTimestampText).toBe(recordedTimestamp);
});
