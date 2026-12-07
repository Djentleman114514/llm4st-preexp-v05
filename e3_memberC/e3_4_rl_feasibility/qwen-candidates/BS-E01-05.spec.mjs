import { test, expect } from "../../../shared/fixture.mjs";

test.use({ app: "bookstack" });

test("评论树结构验证", async ({ openSession }) => {
  const page = await openSession("bookstack_admin", "/books/book/page/page-template");

  // 记录初始评论树结构
  const initialComments = [];
  const commentBoxes = page.locator(".comment-box");
  const count = await commentBoxes.count();

  for (let i = 0; i < count; i++) {
    const comment = commentBoxes.nth(i);
    const id = await comment.getAttribute("id");
    const content = await comment.locator(".content p").innerText();
    initialComments.push({ id, content });
  }

  // 点击添加评论按钮
  await page.getByRole("button", { name: "Add Comment" }).click();

  // 输入新评论内容
  const iframe = page.frameLocator('iframe[title="Rich Text Area"]');
  await iframe.locator("body").fill("I like this template");

  // 保存评论
  await page.getByRole("button", { name: "Save Comment" }).click();

  // 刷新页面
  await page.reload();

  // 验证评论树结构
  const updatedComments = [];
  const updatedCommentBoxes = page.locator(".comment-box");
  const updatedCount = await updatedCommentBoxes.count();

  for (let i = 0; i < updatedCount; i++) {
    const comment = updatedCommentBoxes.nth(i);
    const id = await comment.getAttribute("id");
    const content = await comment.locator(".content p").innerText();
    updatedComments.push({ id, content });
  }

  // 验证评论数量增加了1
  expect(updatedCount).toBe(count + 1);

  // 验证所有初始评论都存在且内容未变
  for (const initial of initialComments) {
    const found = updatedComments.find(c => c.id === initial.id && c.content === initial.content);
    expect(found).toBeDefined();
  }

  // 验证新增评论存在
  const newComment = updatedComments.find(c => c.content === "I like this template");
  expect(newComment).toBeDefined();
});
