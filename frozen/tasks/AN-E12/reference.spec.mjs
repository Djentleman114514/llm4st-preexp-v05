import { test, expect } from '../../../shared/fixture.mjs';

test('AN-E12 保存公告 A 正文并保持公告 B 正文不变', async ({ openSession }) => {
  const page = await openSession('depot_admin', '/#/config/announcement');
  const target = page.getByRole('row').filter({ hasText: '南仓小麦样品复核安排' });
  const other = page.getByRole('row').filter({ hasText: '北仓粮情巡查安排' });
  const editor = page.getByRole('dialog', { name: '编辑公告' });
  const body = editor.getByPlaceholder('请输入公告正文，支持换行');

  async function readBody(row) {
    await row.getByRole('button', { name: '编辑', exact: true }).click();
    await expect(body).not.toHaveValue('');
    const value = await body.inputValue();
    await editor.getByRole('button', { name: '取消', exact: true }).click();
    await expect(editor).toBeHidden();
    return value;
  }

  const oldTarget = await readBody(target);
  const oldOther = await readBody(other);
  const updated = '南仓小麦留样复核改为本周五上午，复核记录提交质检室。';
  expect(oldTarget).not.toBe(updated);
  expect(oldTarget).not.toBe(oldOther);

  await target.getByRole('button', { name: '编辑', exact: true }).click();
  await body.fill(updated);
  await editor.getByRole('button', { name: '保存', exact: true }).click();
  await expect(page.getByText('公告已保存', { exact: true })).toBeVisible();

  await page.reload();
  expect(await readBody(target)).toBe(updated);
  expect(await readBody(other)).toBe(oldOther);
});
