import { test, expect } from "../../../shared/fixture.mjs";

test.use({ app: "bookstack" });

test("个人主页 Pages 统计数字与实际创建页面条目总数严格相等", async ({ openSession }) => {
  const page = await openSession("bookstack_admin", "/user/admin");

  // U1: 读取个人主页 Created Content 中的 Pages 统计数字
  const createdContent = page.locator("#recent-user-activity").locator("..");
  // 个人主页的 Created Content 区域通常包含 Pages 统计；使用结构性定位
  const pagesStat = page
    .locator("text=Created Content")
    .locator("..")
    .locator("text=Pages")
    .locator("..");

  // 读取统计数字：优先从包含 "Pages" 的统计块中提取数字
  const statText = await pagesStat.innerText();
  const statMatch = statText.match(/(\d+)/);
  expect(statMatch).not.toBeNull();
  const pagesCount = parseInt(statMatch[1], 10);
  expect(Number.isInteger(pagesCount)).toBe(true);
  expect(pagesCount).toBeGreaterThanOrEqual(0);

  // U2: 查询该用户实际创建的全部页面列表
  await page.goto("/search?term=%7Bcreated_by%3Aadmin%7D+%7Btype%3Apage%7D");

  // 读取结果总数
  const totalText = await page.locator("h6.text-muted").first().innerText();
  const totalMatch = totalText.match(/(\d+)\s+total results found/);
  expect(totalMatch).not.toBeNull();
  const totalResults = parseInt(totalMatch[1], 10);

  // 读取页面条目数量
  const pageItems = page.locator(".entity-list a.page.entity-list-item");
  const itemCount = await pageItems.count();

  // 结果总数与列表条目数量一致
  expect(totalResults).toBe(itemCount);

  // U3: 个人主页 Pages 统计数字与实际页面条目总数严格相等
  expect(pagesCount).toBe(itemCount);
});
