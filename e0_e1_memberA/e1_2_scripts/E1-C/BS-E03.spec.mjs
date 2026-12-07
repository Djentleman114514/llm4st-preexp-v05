import { test, expect } from "../../../shared/fixture.mjs";

test.use({ app: "bookstack" });

test("个人主页 Pages 统计数字与实际创建页面条目总数严格相等", async ({ openSession }) => {
  const page = await openSession("bookstack_admin", "/user/admin");

  // U1: 读取个人主页 Created Content 区域 Pages 统计数字
  const createdContent = page.locator("#recent-user-activity");
  await expect(createdContent).toBeVisible();

  // 定位 Created Content 区域中的 Pages 统计数字
  const pagesStatText = await page
    .locator("#recent-user-activity")
    .getByText(/Pages/i)
    .first()
    .textContent();
  const pagesStatMatch = pagesStatText && pagesStatText.match(/\d+/);
  expect(pagesStatMatch).not.toBeNull();
  const pagesStat = parseInt(pagesStatMatch[0], 10);
  expect(Number.isInteger(pagesStat)).toBe(true);
  expect(pagesStat).toBeGreaterThanOrEqual(0);

  // U2: 执行搜索 {created_by:admin} {type:page}
  await page.goto("http://127.0.0.1:4180/search?term=%7Bcreated_by%3Aadmin%7D+%7Btype%3Apage%7D");

  await expect(page.getByRole("heading", { name: "Search Results" })).toBeVisible();

  // 读取结果总数
  const totalText = await page
    .locator("h6.text-muted")
    .filter({ hasText: /total results found/i })
    .first()
    .textContent();
  const totalMatch = totalText && totalText.match(/\d+/);
  expect(totalMatch).not.toBeNull();
  const totalResults = parseInt(totalMatch[0], 10);

  // 读取实际渲染的页面条目列表
  const pageItems = page.locator(".entity-list a.page.entity-list-item");
  const itemCount = await pageItems.count();

  // 条目数量与结果总数一致
  expect(itemCount).toBe(totalResults);

  // 条目均为 Page 类型，不含 Chapter/Book/Shelf 干扰对象
  const nonPageItems = page.locator(
    ".entity-list a.chapter.entity-list-item, .entity-list a.book.entity-list-item, .entity-list a.bookshelf.entity-list-item"
  );
  await expect(nonPageItems).toHaveCount(0);

  // U3: 严格相等比较
  expect(pagesStat).toBe(itemCount);
});
