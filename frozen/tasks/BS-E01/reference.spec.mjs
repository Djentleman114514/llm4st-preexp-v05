import { test, expect } from '../../../shared/fixture.mjs';
import { benchmarkCommentVariant } from '../../../e3_memberC/bug_patches/bookstack-comment.mjs';

test.use({ app: 'bookstack' });

function commentTree(page) {
  return page.locator('.comment-box[id]').evaluateAll(boxes => {
    const branches = new Map(boxes.map(box => [box.closest('.comment-branch'), box.id]));
    return boxes.map(box => {
      const branch = box.closest('.comment-branch');
      const parent = branch.parentElement.closest('.comment-branch');
      return {
        id: box.id,
        parent: branches.get(parent) ?? null,
        text: [...box.querySelectorAll('.content p')].map(p => p.textContent.trim()).join('\n'),
      };
    });
  });
}

test('BS-E01 a new root comment preserves existing comments and hierarchy', async ({ openSession }) => {
  const variant = process.env.LLM4ST_BOOKSTACK_REWARD === 'comment'
    ? benchmarkCommentVariant(process.env.LLM4ST_BOOKSTACK_ENV_DIR)
    : undefined;
  const page = await openSession('bookstack_admin', '/', variant);
  await page.locator('#recent-pages').getByRole('link', { name: 'Page Template', exact: true }).click();
  const original = await commentTree(page);
  expect(original.length).toBeGreaterThan(1);
  expect(original.some(comment => comment.parent !== null), 'seed includes nested comments').toBe(true);

  const text = 'I like this template';
  await page.waitForFunction(() => typeof window.tinymce?.addI18n === 'function');
  await page.getByRole('button', { name: 'Add Comment', exact: true }).click();
  const richTextFrame = page.locator('iframe[title="Rich Text Area"]');
  const plainTextEditor = page.getByRole('textbox', { name: 'Leave a comment here' });
  await expect(richTextFrame.or(plainTextEditor)).toBeVisible();
  if (await richTextFrame.isVisible()) {
    const editor = page.frameLocator('iframe[title="Rich Text Area"]').locator('body[contenteditable="true"]');
    await expect(editor).toBeVisible();
    await editor.pressSequentially(text);
    await expect(editor).toHaveText(text);
  } else {
    await plainTextEditor.fill(text);
    await expect(plainTextEditor).toHaveValue(text);
  }
  await page.getByRole('button', { name: 'Save Comment', exact: true }).click();
  await expect(page.locator('.comment-box[id] .content').getByText(text, { exact: true })).toBeVisible();
  await page.reload();

  const updated = await commentTree(page);
  expect(updated.filter(comment => comment.text === text)).toEqual([
    { id: expect.any(String), parent: null, text },
  ]);
  expect(updated.filter(comment => comment.text !== text), 'R2 existing comment tree remains intact').toEqual(original);
});
