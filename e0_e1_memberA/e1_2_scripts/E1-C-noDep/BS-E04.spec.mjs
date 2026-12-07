import { test, expect } from "../../../shared/fixture.mjs";

test.use({ app: "bookstack" });

test("Page Template 创建活动与页面 Details 元数据一致", async ({ openSession }) => {
  const page = await openSession("bookstack_admin", "/");

  // U1: 仪表盘 Recent Activity 中「Page Template」的创建活动记录
  const activityCard = page.locator("#recent-activity");
  await expect(activityCard).toBeVisible();

  const activityItems = activityCard.locator(".activity-list-item");
  const createdPageTemplateItem = activityItems
    .filter({ hasText: "created page" })
    .filter({ has: page.getByRole("link", { name: "Page Template", exact: true }) });

  await expect(createdPageTemplateItem).toHaveCount(1);
  await expect(createdPageTemplateItem.getByRole("link", { name: "Admin", exact: true })).toBeVisible();
  await expect(createdPageTemplateItem.locator("small")).toHaveText("20 hours ago");

  // U2: 打开「Page Template」页面，查看右侧 Details 元数据
  await page.goto("http://127.0.0.1:4180/books/book/page/page-template");
  await expect(page).toHaveURL(/\/books\/book\/page\/page-template$/);
  await expect(page.getByRole("heading", { name: "Page Template", level: 1 })).toBeVisible();

  await page.getByRole("button", { name: "Toggle Details" }).click();

  const details = page.locator("#details");
  await expect(details).toBeVisible();
  await expect(details.getByRole("link", { name: "Admin", exact: true })).toBeVisible();
  await expect(details.getByText("20 hours ago")).toBeVisible();
});
