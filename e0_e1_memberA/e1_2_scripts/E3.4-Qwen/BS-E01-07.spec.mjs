import { test, expect } from "../../../shared/fixture.mjs";

test.use({ app: "bookstack" });

test("评论树完整性验证", async ({ openSession }) => {
  const page = await openSession("bookstack_admin", "/#/books/book/page/page-template");

  // 步骤 3: 记录初始评论树 T0
  const initialComments = [];
  const commentItems = page.locator(".comment-item");
  const count = await commentItems.count();
  for (let i = 0; i < count; i++) {
    const item = commentItems.nth(i);
    const text = await item.locator(".comment-text").textContent();
    const depth = await item.locator(".comment-depth").getAttribute("data-depth") || "0";
    initialComments.push({ text, depth });
  }

  // 步骤 4: 发表新评论
  const commentInput = page.getByPlaceholder("Add a comment...");
  const submitButton = page.getByRole("button", { name: "Submit Comment" });
  await commentInput.fill("I like this template");
  await submitButton.click();

  // 步骤 5: 刷新页面
  await page.reload();

  // 步骤 6 & 7: 校验评论树
  const updatedComments = [];
  const updatedCommentItems = page.locator(".comment-item");
  const updatedCount = await updatedCommentItems.count();
  for (let i = 0; i < updatedCount; i++) {
    const item = updatedCommentItems.nth(i);
    const text = await item.locator(".comment-text").textContent();
    const depth = await item.locator(".comment-depth").getAttribute("data-depth") || "0";
    updatedComments.push({ text, depth });
  }

  // 验证原有评论是否完整保留
  expect(updatedComments.length).toBe(initialComments.length + 1);
  for (let i = 0; i < initialComments.length; i++) {
    expect(updatedComments[i]).toEqual(initialComments[i]);
  }

  // 验证新增评论
  const lastComment = updatedComments[updatedComments.length - 1];
  expect(lastComment.text).toBe("I like this template");
});
