import { test, expect } from "../../../shared/fixture.mjs";

test.use({ app: "bookstack" });

test("Page Template 仪表盘活动记录与详情元数据一致", async ({ openSession }) => {
  const page = await openSession("bookstack_admin", "/");

  // U1: 在 Recent Activity 中定位「created page」且目标为「Page Template」的条目
  const activityCard = page.locator("#recent-activity");
  await expect(activityCard).toBeVisible();

  const activityItems = activityCard.locator(".activity-list-item");
  const createdPageTemplateItem = activityItems
    .filter({ hasText: "created page" })
    .filter({ has: page.getByRole("link", { name: "Page Template", exact: true }) });

  await expect(createdPageTemplateItem).toHaveCount(1);

  const activityUser = await createdPageTemplateItem
    .getByRole("link", { name: "Admin", exact: true })
    .innerText();
  const activityTimestamp = await createdPageTemplateItem
    .locator("span.text-muted small")
    .innerText();

  expect(activityUser.trim()).toBe("Admin");
  expect(activityTimestamp.trim().length).toBeGreaterThan(0);

  // U2: 进入 Page Template 页面并打开 Details 面板
  await page.goto("http://127.0.0.1:4180/books/book/page/page-template");
  await expect(page).toHaveURL(/\/books\/book\/page\/page-template$/);
  await expect(page.getByRole("heading", { name: "Page Template", level: 1 })).toBeVisible();

  await page.getByRole("button", { name: "Toggle Details" }).click();

  // Details 面板为结构性断言：读取创建者与创建时间
  const detailsPanel = page.locator("#details-panel, .page-details, [data-page-details]").first();
  await expect(detailsPanel).toBeVisible();

  const detailsText = await detailsPanel.innerText();
  expect(detailsText.length).toBeGreaterThan(0);

  // U3: 创建者一致性
  expect(detailsText).toContain(activityUser.trim());

  // U4: 时间戳一致性
  expect(detailsText).toContain(activityTimestamp.trim());
});
