import { test, expect } from '../../../../shared/fixture.mjs';

test.use({ app: 'bookstack' });

async function snapshotComments(page) {
  return page.locator('.comment-box[id]').evaluateAll(nodes => {
    const branchIdMap = new Map(nodes.map(el => [el.closest('.comment-branch'), el.id]));
    return nodes.map(el => {
      const ownBranch = el.closest('.comment-branch');
      const outerBranch = ownBranch.parentElement.closest('.comment-branch');
      const paragraphs = Array.from(el.querySelectorAll('.content p')).map(p => p.textContent.trim());
      return {
        commentId: el.id,
        parentId: branchIdMap.get(outerBranch) ?? null,
        body: paragraphs.join('\n'),
      };
    });
  });
}

test('BS-E01 posting template comment appends one root node without altering existing tree', async ({ openSession }) => {
  const page = await openSession('bookstack_admin', '/');
  await page.locator('#recent-pages a', { hasText: 'Page Template' }).first().click();

  const beforeTree = await snapshotComments(page);
  expect(beforeTree.length >= 2).toBe(true);

  const newCommentText = 'I like this template';
  await page.locator('button', { hasText: 'Add Comment' }).click();
  const richBody = page.frameLocator('iframe[title="Rich Text Area"]').locator('body[contenteditable="true"]');
  await expect(richBody).toBeVisible();
  await richBody.pressSequentially(newCommentText);
  await page.locator('button:visible', { hasText: 'Save Comment' }).click();
  await expect(page.locator('.comment-box[id] div.content p', { hasText: newCommentText })).toBeVisible();

  await page.reload({ waitUntil: 'networkidle' });
  const afterTree = await snapshotComments(page);
  expect(afterTree.length).toBe(beforeTree.length + 1);

  const addedNodes = afterTree.filter(node => node.body === newCommentText);
  expect(addedNodes.length).toBe(1);
  expect(addedNodes[0].parentId).toBeNull();

  const preservedNodes = afterTree.filter(node => node.body !== newCommentText);
  expect(preservedNodes.length).toBe(beforeTree.length);
  for (let i = 0; i < beforeTree.length; i += 1) {
    expect(preservedNodes[i]).toStrictEqual(beforeTree[i]);
  }
});
