import { test, expect } from "../../../shared/fixture.mjs";

test.use({ app: "bookstack" });

test("记录评论树并验证新增评论", async ({ openSession }) => {
  const page = await openSession("bookstack_admin", "/books/book/page/page-template");

  // 记录初始评论树结构
  const initialComments = await page.locator(".comment-box").all();
  const initialCommentTexts = [];
  for (const comment of initialComments) {
    const text = await comment.locator(".content p").textContent();
    initialCommentTexts.push(text);
  }

  // 点击添加评论按钮
  await page.getByRole("button", { name: "Add Comment" }).click();

  // 在富文本编辑器中输入新评论
  const iframe = page.frameLocator('iframe[title="Rich Text Area"]');
  await iframe.locator("body").fill("I like this template");

  // 保存评论
  await page.getByRole("button", { name: "Save Comment" }).click();

  // 刷新页面以确保更新
  await page.reload();

  // 验证评论树是否包含原始评论
  const updatedComments = await page.locator(".comment-box").all();
  const updatedCommentTexts = [];
  for (const comment of updatedComments) {
    const text = await comment.locator(".content p").textContent();
    updatedCommentTexts.push(text);
  }

  // 验证所有原始评论都存在
  for (const text of initialCommentTexts) {
    expect(updatedCommentTexts).toContain(text);
  }

  // 验证新增的评论存在
  expect(updatedCommentTexts).toContain("I like this template");

  // 验证评论总数增加了1
  expect(updatedCommentTexts.length).toBe(initialCommentTexts.length + 1);
});
