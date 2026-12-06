import { test, expect } from "../../../shared/fixture.mjs";

test.use({ app: "bookstack" });

test("Page Template 评论树在新增评论后严格等于初始树加一条目标评论", async ({ openSession }) => {
  const page = await openSession("bookstack_admin", "/books/book/page/page-template");

  // U1: 记录初始评论树结构（文本 + 层级）
  const commentNodes = page.locator(".comment, .comment-box, [id^='comment']").filter({ hasText: /\S/ });
  const initialCount = await commentNodes.count();
  const initialTree = [];
  for (let i = 0; i < initialCount; i++) {
    const node = commentNodes.nth(i);
    const text = (await node.innerText()).trim();
    const depth = await node.evaluate((el) => {
      let d = 0;
      let cur = el.parentElement;
      while (cur) {
        if (cur.classList && (cur.classList.contains("comment") || cur.id && cur.id.startsWith("comment"))) {
          d++;
        }
        cur = cur.parentElement;
      }
      return d;
    });
    initialTree.push({ text, depth });
  }

  // U2: 发表新评论
  const commentBox = page.locator("textarea[name='text'], textarea[name='html'], textarea").first();
  await commentBox.fill("I like this template");
  const saveButton = page.getByRole("button", { name: /save|comment|post|submit/i }).first();
  await saveButton.click();

  // U3: 刷新后重新读取评论树
  await page.reload();
  const refreshedNodes = page.locator(".comment, .comment-box, [id^='comment']").filter({ hasText: /\S/ });
  await expect(refreshedNodes.first()).toBeVisible();
  const refreshedCount = await refreshedNodes.count();
  const refreshedTree = [];
  for (let i = 0; i < refreshedCount; i++) {
    const node = refreshedNodes.nth(i);
    const text = (await node.innerText()).trim();
    const depth = await node.evaluate((el) => {
      let d = 0;
      let cur = el.parentElement;
      while (cur) {
        if (cur.classList && (cur.classList.contains("comment") || cur.id && cur.id.startsWith("comment"))) {
          d++;
        }
        cur = cur.parentElement;
      }
      return d;
    });
    refreshedTree.push({ text, depth });
  }

  // U4: 比对 —— 恰好新增一条目标评论，原有节点完整保留
  const targetText = "I like this template";
  const targetMatches = refreshedTree.filter((n) => n.text.includes(targetText));
  expect(targetMatches.length).toBe(1);

  // 移除目标评论后应与初始树完全一致
  const withoutTarget = refreshedTree.filter((n) => !n.text.includes(targetText));
  expect(withoutTarget.length).toBe(initialTree.length);
  expect(withoutTarget).toEqual(initialTree);
});
