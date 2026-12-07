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
    const depth = await comment.getAttribute("data-depth") || "0";
    commentNodes.push({ text, depth });
  }

  const initialTree = commentNodes;

  // 步骤 4: 发表新评论
  const newCommentText = "I like this template";
  await page.getByPlaceholder("Write a comment...").fill(newCommentText);
  await page.getByRole("button", { name: "Post Comment" }).click();

  // 步骤 5: 刷新页面并获取新评论树
  await page.reload();
  const updatedComments = page.locator(".comment");
  const updatedCount = await updatedComments.count();

  const updatedTree = [];
  for (let i = 0; i < updatedCount; i++) {
    const comment = updatedComments.nth(i);
    const text = await comment.locator(".comment-text").textContent();
    const depth = await comment.getAttribute("data-depth") || "0";
    updatedTree.push({ text, depth });
  }

  // 步骤 6: 校验原有评论节点是否完整保留
  for (const node of initialTree) {
    const found = updatedTree.some(
      updatedNode => updatedNode.text === node.text && updatedNode.depth === node.depth
    );
    expect(found).toBe(true);
  }

  // 步骤 7: 校验新增节点
  const addedNodes = updatedTree.filter(
    updatedNode => !initialTree.some(initialNode => 
      initialNode.text === updatedNode.text && initialNode.depth === updatedNode.depth
    )
  );

  expect(addedNodes).toHaveLength(1);
  expect(addedNodes[0].text).toBe(newCommentText);
});
