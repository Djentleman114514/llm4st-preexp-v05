import { test, expect } from '../../../../shared/fixture.mjs';

test.use({ app: 'ainong' });

async function confirmDialog(page) {
  const modal = page.locator('.el-message-box:visible');
  await expect(modal).toBeVisible();
  await modal.getByRole('button', { name: '确定', exact: true }).click();
}

test('AN-E08 announcement lifecycle across creator and reviewer sessions', async ({ openSession }) => {
  const title = 'V05收储点冬季库容维护通知';

  const author = await openSession('depot_admin_creator', '/#/config/announcement');
  const rowAuthor = author.locator('.el-table__body tbody tr').filter({ hasText: title });
  await expect(rowAuthor).toContainText('草稿');
  await expect(rowAuthor.getByRole('button', { name: '编辑' })).toBeVisible();
  await expect(rowAuthor.getByRole('button', { name: '提交审核' })).toBeVisible();

  await rowAuthor.getByRole('button', { name: '提交审核' }).click();
  await confirmDialog(author);
  await expect(author.getByText('已提交审核')).toBeVisible();

  await author.reload({ waitUntil: 'networkidle' });
  await expect(rowAuthor).toContainText('待审核');
  await expect(rowAuthor.getByRole('button', { name: '编辑' })).toBeHidden();
  await expect(rowAuthor.getByRole('button', { name: '撤回' })).toBeHidden();

  const approver = await openSession('city_admin_reviewer', '/#/config/announcement');
  const rowApprover = approver.locator('.el-table__body tbody tr').filter({ hasText: title });
  await expect(rowApprover).toContainText('待审核');
  await rowApprover.getByRole('button', { name: '通过' }).click();
  await confirmDialog(approver);
  await expect(approver.getByText('已通过并发布')).toBeVisible();

  await author.reload({ waitUntil: 'networkidle' });
  await expect(rowAuthor).toContainText('已发布');
  await expect(rowAuthor.getByRole('button', { name: '编辑' })).toBeHidden();
  await expect(rowAuthor.getByRole('button', { name: '撤回' })).toBeVisible();

  await rowAuthor.getByRole('button', { name: '撤回' }).click();
  await confirmDialog(author);
  await expect(author.getByText('已撤回')).toBeVisible();

  await author.reload({ waitUntil: 'networkidle' });
  await expect(rowAuthor).toContainText('草稿');
  await expect(rowAuthor.getByRole('button', { name: '编辑' })).toBeVisible();
  await expect(rowAuthor.getByRole('button', { name: '提交审核' })).toBeVisible();
  await expect(rowAuthor.getByRole('button', { name: '撤回' })).toBeHidden();
});
