import { test, expect } from "../../../shared/fixture.mjs";

test.use({ app: "bookstack" });

test("记录评论树并验证新增评论后结构不变", async ({ openSession }) => {
  const page = await openSession("bookstack_admin", "/books/book/page/page-template");

  // 记录初始评论树结构
  const initialComments = [];
  const commentBoxes = page.locator(".comment-box");
  const count = await commentBoxes.count();

  for (let i = 0; i < count; i++) {
    const comment = commentBoxes.nth(i);
    const text = await comment.locator(".content p").textContent();
    const id = await comment.getAttribute("id");
    initialComments.push({ id, text });
  }

  // 点击添加评论按钮
  await page.getByRole("button", { name: "Add Comment" }).click();

  // 在富文本编辑器中输入新评论
  const iframe = page.frameLocator("iframe[title='Rich Text Area']");
  await iframe.locator("body").fill("I like this template");

  // 保存评论
  await page.getByRole("button", { name: "Save Comment" }).click();

  // 刷新页面以确保评论已保存
  await page.reload();

  // 验证评论树结构是否一致，且新增了指定评论
  const updatedComments = [];
  const updatedCommentBoxes = page.locator(".comment-box");
  const updatedCount = await updatedCommentBoxes.count();

  for (let i = 0; i < updatedCount; i++) {
    const comment = updatedCommentBoxes.nth(i);
    const text = await comment.locator(".content p").textContent();
    const id = await comment.getAttribute("id");
    updatedComments.push({ id, text });
  }

  // 验证评论总数加一
  expect(updatedCount).toBe(count + 1);

  // 验证所有旧评论都存在且内容未变
  for (const initial of initialComments) {
    const found = updatedComments.find(c => c.id === initial.id && c.text === initial.text);
    expect(found).toBeDefined();
  }

  // 验证新增评论存在且内容正确
  const newComment = updatedComments.find(c => c.text === "I like this template");
  expect(newComment).toBeDefined();
});
