import { test, expect } from "../../../shared/fixture.mjs";

test.use({ app: "bookstack" });

test("记录评论树并验证新增评论", async ({ openSession }) => {
  const page = await openSession("bookstack_admin", "/books/book/page/page-template");

  // 记录初始评论树结构
  const initialComments = [];
  const commentBoxes = await page.locator(".comment-box").all();
  
  for (const box of commentBoxes) {
    const id = await box.getAttribute("id");
    const content = await box.locator(".content p").textContent();
    initialComments.push({ id, content });
  }

  // 点击添加评论按钮
  await page.getByRole("button", { name: "Add Comment" }).click();

  // 输入新评论内容
  const iframe = page.frameLocator("iframe[title='Rich Text Area']");
  await iframe.locator("body").fill("I like this template");

  // 保存评论
  await page.getByRole("button", { name: "Save Comment" }).click();

  // 刷新页面以确保评论被保存
  await page.reload();

  // 验证评论树结构是否正确
  const updatedComments = [];
  const updatedCommentBoxes = await page.locator(".comment-box").all();

  for (const box of updatedCommentBoxes) {
    const id = await box.getAttribute("id");
    const content = await box.locator(".content p").textContent();
    updatedComments.push({ id, content });
  }

  // 验证评论数量增加了1
  expect(updatedComments.length).toBe(initialComments.length + 1);

  // 验证所有原始评论都存在且内容未变
  for (const initial of initialComments) {
    const found = updatedComments.find(c => c.id === initial.id && c.content === initial.content);
    expect(found).toBeDefined();
  }

  // 验证新增的评论存在且内容正确
  const newComment = updatedComments.find(c => !initialComments.some(i => i.id === c.id));
  expect(newComment).toBeDefined();
  expect(newComment.content).toBe("I like this template");
});
