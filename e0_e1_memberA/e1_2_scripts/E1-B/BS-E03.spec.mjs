import { test, expect } from "../../../shared/fixture.mjs";

test.use({ app: "bookstack" });

test("个人主页 Pages 统计与创建页面搜索结果总数一致", async ({ openSession }) => {
  const page = await openSession("bookstack_admin", "/user/admin");

  // 步骤 1 & 2：个人主页加载
  await expect(page).toHaveURL(/\/user\/admin$/);
  await expect(page).toHaveTitle("Admin | BookStack");
  await expect(page.getByRole("link", { name: "Admin" }).first()).toBeVisible();

  // 步骤 3：读取 Created Content 中 Pages 统计数字
  const createdContent = page.locator("#recent-user-activity");
  await expect(createdContent).toBeVisible();

  // 通过页面结构定位 Pages 统计数字：查找包含 "Pages" 标签的统计项
  const pagesStat = page
    .locator("text=Pages")
    .locator("xpath=ancestor::*[self::div or self::a][1]");
  await expect(pagesStat.first()).toBeVisible();

  // 从统计项中提取数字
  const pagesStatText = await pagesStat.first().innerText();
  const pagesMatch = pagesStatText.match(/(\d+)/);
  expect(pagesMatch).not.toBeNull();
  const pagesCount = parseInt(pagesMatch[1], 10);
  expect(Number.isInteger(pagesCount)).toBe(true);

  // 步骤 4：搜索 {created_by:admin} {type:page}
  const searchInput = page.getByRole("textbox", { name: "Search" });
  await searchInput.fill("{created_by:admin} {type:page}");
  await searchInput.press("Enter");

  await expect(page).toHaveURL(
    /\/search\?term=%7Bcreated_by%3Aadmin%7D\+%7Btype%3Apage%7D/
  );
  await expect(
    page.getByRole("heading", { name: "Search Results" })
  ).toBeVisible();

  // 步骤 5：读取总数文案并统计条目数量
  const totalText = await page
    .locator("h6.text-muted")
    .filter({ hasText: /total results found/ })
    .innerText();
  const totalMatch = totalText.match(/(\d+)\s+total results found/);
  expect(totalMatch).not.toBeNull();
  const totalResults = parseInt(totalMatch[1], 10);

  const resultItems = page.locator(".entity-list .entity-list-item");
  const itemCount = await resultItems.count();
  expect(itemCount).toBe(totalResults);

  // 结果列表仅包含页面类型条目
  const pageItems = page.locator(".entity-list .entity-list-item.page");
  const pageItemCount = await pageItems.count();
  expect(pageItemCount).toBe(itemCount);

  // 步骤 6：N 与 M 严格相等
  expect(pagesCount).toBe(totalResults);
  expect(pagesCount).toBe(itemCount);
});
