import { test, expect } from "../../../shared/fixture.mjs";

test.use({ app: "bookstack" });

test("评论树完整性验证", async ({ openSession }) => {
  const page = await openSession("bookstack_admin", "/#/books/book/page/page-template");

  // 步骤 3: 记录初始评论树
  const commentNodes = [];
  const comments = page.locator(".comment");
  const count = await comments.count();

  for (let i = 0; i < count; i++) {
    const comment = comments.nth(i);
    const text = await comment.locator(".comment-text").textContent();
    const depth = await comment.locator(".comment-depth").count();
    commentNodes.push({ text, depth });
  }

  const initialTree = commentNodes;

  // 步骤 4: 发表新评论
  const newCommentText = "I like this template";
  await page.getByPlaceholder("Add a comment...").fill(newCommentText);
  await page.getByRole("button", { name: "Post Comment" }).click();

  // 步骤 5: 刷新页面
  await page.reload();

  // 步骤 6 & 7: 校验评论树
  const updatedComments = page.locator(".comment");
  const updatedCount = await updatedComments.count();

  const updatedTree = [];
  for (let i = 0; i < updatedCount; i++) {
    const comment = updatedComments.nth(i);
    const text = await comment.locator(".comment-text").textContent();
    const depth = await comment.locator(".comment-depth").count();
    updatedTree.push({ text, depth });
  }

  // 校验原有评论是否完整保留
  for (const node of initialTree) {
    const found = updatedTree.some(
      updatedNode => updatedNode.text === node.text && updatedNode.depth === node.depth
    );
    expect(found).toBe(true);
  }

  // 校验新增评论是否正确
  const newCommentExists = updatedTree.some(node => node.text === newCommentText);
  expect(newCommentExists).toBe(true);

  // 校验总评论数是否为初始数 + 1
  expect(updatedTree.length).toBe(initialTree.length + 1);
});
