import { test, expect } from "../../../shared/fixture.mjs";

test.use({ app: "bookstack" });

test("Page Template 评论树在新增评论后严格等于初始树且恰好新增一条目标评论", async ({ openSession }) => {
  const page = await openSession("bookstack_admin", "/books/book/page/page-template");

  await expect(page.getByRole("heading", { name: "Page Template", level: 1 })).toBeVisible();
  await expect(page.getByText("Page Description Template")).toBeVisible();

  const commentNodes = page.locator(".comment");
  const commentBodies = page.locator(".comment .comment-text, .comment .content");

  const collectTree = async () => {
    const count = await commentNodes.count();
    const nodes = [];
    for (let i = 0; i < count; i++) {
      const node = commentNodes.nth(i);
      const text = (await node.innerText()).trim();
      const depth = await node.evaluate((el) => {
        let d = 0;
        let cur = el.parentElement;
        while (cur) {
          if (cur.classList && cur.classList.contains("comment")) d++;
          cur = cur.parentElement;
        }
        return d;
      });
      nodes.push({ text, depth });
    }
    return nodes;
  };

  const t0 = await collectTree();

  const commentInput = page.locator("textarea[name='text'], textarea[name='html'], .comment-box textarea").first();
  await commentInput.fill("I like this template");
  await page.getByRole("button", { name: /save|submit|comment|post/i }).first().click();

  await page.reload();

  await expect(page.getByRole("heading", { name: "Page Template", level: 1 })).toBeVisible();

  const t1 = await collectTree();

  const targetText = "I like this template";
  const t1WithoutTarget = t1.filter((n) => n.text !== targetText);
  const targetNodes = t1.filter((n) => n.text === targetText);

  expect(targetNodes.length).toBe(1);
  expect(t1WithoutTarget).toEqual(t0);
  expect(t1.length).toBe(t0.length + 1);
});
