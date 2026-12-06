import { test, expect } from "../../../shared/fixture.mjs";

test.use({ app: "bookstack" });

test("仪表盘 Recent Activity 与 Page Template Details 元数据一致性", async ({ openSession }) => {
  const page = await openSession("bookstack_admin", "/");

  // 1. 仪表盘加载成功
  await expect(page).toHaveTitle("BookStack");
  const recentActivity = page.locator("#recent-activity");
  await expect(recentActivity).toBeVisible();
  await expect(recentActivity.getByRole("heading", { name: "Recent Activity" })).toBeVisible();

  // 2. 定位目标活动条目：created page + Page Template
  const targetItem = recentActivity
    .locator(".activity-list-item")
    .filter({ hasText: "created page" })
    .filter({ has: page.getByRole("link", { name: "Page Template", exact: true }) });
  await expect(targetItem).toHaveCount(1);

  // 3. 读取基准值 A 与 T
  const actorLink = targetItem.getByRole("link", { name: "Admin", exact: true });
  await expect(actorLink).toBeVisible();
  const actorA = (await actorLink.textContent())?.trim();
  expect(actorA).toBeTruthy();
  expect(actorA).toBe("Admin");

  const timeText = (await targetItem.locator("small").textContent())?.trim();
  expect(timeText).toBeTruthy();
  expect(timeText).toBe("20 hours ago");
  const timeT = timeText;

  // 4. 点击 Page Template 链接跳转
  await targetItem.getByRole("link", { name: "Page Template", exact: true }).click();
  await expect(page).toHaveURL(/\/books\/book\/page\/page-template$/);
  await expect(page).toHaveTitle("Page Template | BookStack");
  await expect(page.getByRole("heading", { name: "Page Template", level: 1 })).toBeVisible();

  // 5. 展开 Details 面板
  await page.getByRole("button", { name: "Toggle Details" }).click();
  const detailsPanel = page.locator("#details");
  await expect(detailsPanel).toBeVisible();

  // 6. 创建者与基准 A 一致
  const creatorValue = detailsPanel.locator(".meta-value").first();
  await expect(creatorValue).toBeVisible();
  const creatorText = (await creatorValue.textContent())?.trim();
  expect(creatorText).toBeTruthy();
  expect(creatorText).toBe(actorA);

  // 7. 创建时间与基准 T 一致
  const createdValue = detailsPanel.locator(".meta-value").nth(1);
  await expect(createdValue).toBeVisible();
  const createdText = (await createdValue.textContent())?.trim();
  expect(createdText).toBeTruthy();
  expect(createdText).toBe(timeT);
});
