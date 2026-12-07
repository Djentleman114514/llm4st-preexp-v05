import { test, expect } from "../../../shared/fixture.mjs";

test.use({ app: "bookstack" });

test("个人主页 Pages 统计与实际创建页面总数一致", async ({ openSession }) => {
  const page = await openSession("bookstack_admin", "/user/admin");

  // 2. 个人主页加载成功
  await expect(page).toHaveTitle("Admin | BookStack");

  // 3. 读取 Created Content 中 Pages 统计数字 N
  const createdContent = page.locator("#recent-user-activity");
  await expect(createdContent).toBeVisible();

  // 定位 Pages 统计项：在 Created Content 区域中查找包含 "Pages" 的统计数字
  const pagesStatItem = page
    .locator("section, div")
    .filter({ hasText: /^Pages\s*\d+$/ })
    .first();
  await expect(pagesStatItem).toBeVisible();
  const pagesStatText = await pagesStatItem.innerText();
  const nMatch = pagesStatText.match(/(\d+)/);
  expect(nMatch).not.toBeNull();
  const N = parseInt(nMatch[1], 10);
  expect(Number.isInteger(N)).toBe(true);
  expect(N).toBeGreaterThanOrEqual(0);

  // 4. 进入搜索页查询该用户创建的全部页面
  await page.goto("/search?term=%7Bcreated_by%3Aadmin%7D+%7Btype%3Apage%7D");
  await expect(page).toHaveTitle(
    "Search for {created_by:admin} {type:page} | BookStack"
  );

  // Content Type 中仅 Page 勾选
  const pageCheckbox = page.getByRole("checkbox", { name: "Page", exact: true });
  await expect(pageCheckbox).toBeChecked();
  await expect(page.getByRole("checkbox", { name: "Chapter", exact: true })).not.toBeChecked();
  await expect(page.getByRole("checkbox", { name: "Book", exact: true })).not.toBeChecked();
  await expect(page.getByRole("checkbox", { name: "Shelf", exact: true })).not.toBeChecked();

  // 5. 读取结果总数 M
  const totalHeading = page.getByRole("heading", { level: 6 }).filter({ hasText: /total results found/ });
  await expect(totalHeading).toBeVisible();
  const totalText = await totalHeading.innerText();
  const mMatch = totalText.match(/(\d+)/);
  expect(mMatch).not.toBeNull();
  const M = parseInt(mMatch[1], 10);
  expect(Number.isInteger(M)).toBe(true);
  expect(M).toBeGreaterThanOrEqual(0);

  // 6. 统计实际渲染的页面条目数 K
  const resultItems = page.locator(".entity-list .entity-list-item.page");
  const K = await resultItems.count();
  expect(K).toBe(M);

  // 7. N 严格等于 K
  expect(N).toBe(K);

  // 8. 所有条目均为页面类型（排除章节/书籍/书架）
  const nonPageItems = page.locator(
    ".entity-list .entity-list-item.chapter, .entity-list .entity-list-item.book, .entity-list .entity-list-item.bookshelf"
  );
  await expect(nonPageItems).toHaveCount(0);
});
