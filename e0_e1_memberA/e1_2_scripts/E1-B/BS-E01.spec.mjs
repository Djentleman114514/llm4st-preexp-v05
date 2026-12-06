import { test, expect } from "../../../shared/fixture.mjs";

test.use({ app: "bookstack" });

test("Page Template 评论树在新增评论后保持完整且恰好新增一条", async ({ openSession }) => {
  const page = await openSession("bookstack_admin", "/books/book/page/page-template");

  await expect(page.getByRole("heading", { name: "Page Template", level: 1 })).toBeVisible();
  await expect(page.getByText("Page Description Template")).toBeVisible();

  const commentNodes = page.locator(".comment");
  const initialCount = await commentNodes.count();

  const initialTree = [];
  for (let i = 0; i < initialCount; i++) {
    const node = commentNodes.nth(i);
    const text = (await node.locator(".comment-text").innerText()).trim();
    const depth = await node.evaluate((el) => {
      let d = 0;
      let cur = el.parentElement;
      while (cur) {
        if (cur.classList && cur.classList.contains("comment")) d++;
        cur = cur.parentElement;
      }
      return d;
    });
    initialTree.push({ text, depth });
  }

  const commentBox = page.locator("textarea[name='text']").first();
  await commentBox.fill("I like this template");
  await page.getByRole("button", { name: "Save Comment" }).click();

  await expect(page.getByText("I like this template")).toBeVisible();

  await page.reload();

  await expect(page.getByRole("heading", { name: "Page Template", level: 1 })).toBeVisible();

  const afterCount = await commentNodes.count();
  expect(afterCount).toBe(initialCount + 1);

  const afterTree = [];
  for (let i = 0; i < afterCount; i++) {
    const node = commentNodes.nth(i);
    const text = (await node.locator(".comment-text").innerText()).trim();
    const depth = await node.evaluate((el) => {
      let d = 0;
      let cur = el.parentElement;
      while (cur) {
        if (cur.classList && cur.classList.contains("comment")) d++;
        cur = cur.parentElement;
      }
      return d;
    });
    afterTree.push({ text, depth });
  }

  const targetCount = afterTree.filter((n) => n.text === "I like this template").length;
  expect(targetCount).toBe(1);

  const remaining = afterTree.filter((n) => n.text !== "I like this template");
  expect(remaining).toEqual(initialTree);
});
