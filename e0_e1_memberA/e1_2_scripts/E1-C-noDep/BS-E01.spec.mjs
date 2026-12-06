import { test, expect } from "../../../shared/fixture.mjs";

test.use({ app: "bookstack" });

test("Page Template 评论树在新增评论后保持原有结构并恰好新增一条", async ({ openSession }) => {
  const page = await openSession("bookstack_admin", "/books/book/page/page-template");

  await expect(page.getByRole("heading", { name: "Page Template", level: 1 })).toBeVisible();

  const commentNodes = page.locator(".comment");
  const initialCount = await commentNodes.count();

  const initialTexts = [];
  for (let i = 0; i < initialCount; i++) {
    initialTexts.push((await commentNodes.nth(i).innerText()).trim());
  }

  const commentBox = page.locator("#comment-editor, textarea[name='html'], textarea[name='text']").first();
  await commentBox.fill("I like this template");
  await page.getByRole("button", { name: /save comment|comment/i }).first().click();

  await page.reload();
  await expect(page.getByRole("heading", { name: "Page Template", level: 1 })).toBeVisible();

  const afterNodes = page.locator(".comment");
  const afterCount = await afterNodes.count();

  expect(afterCount).toBe(initialCount + 1);

  const afterTexts = [];
  for (let i = 0; i < afterCount; i++) {
    afterTexts.push((await afterNodes.nth(i).innerText()).trim());
  }

  const newCommentMatches = afterTexts.filter((t) => t.includes("I like this template"));
  expect(newCommentMatches.length).toBe(1);

  const remaining = afterTexts.filter((t) => !t.includes("I like this template"));
  expect(remaining).toEqual(initialTexts);
});
