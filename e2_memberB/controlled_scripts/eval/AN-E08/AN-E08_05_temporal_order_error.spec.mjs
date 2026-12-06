import { test, expect } from '../../../../shared/fixture.mjs';

test.use({ app: 'ainong' });

const TARGET_TITLE = 'V05收储点冬季库容维护通知';

function targetRow(page) {
  return page.locator('.el-table__body tbody tr', { hasText: TARGET_TITLE });
}

test('AN-E08 announcement state machine without reload persistence checks', async ({ openSession }) => {
  const creatorPage = await openSession('depot_admin_creator', '/#/config/announcement');
  const creatorRow = targetRow(creatorPage);
  await expect(creatorRow).toContainText('草稿');
  await expect(creatorRow.getByRole('button', { name: '编辑', exact: true })).toBeVisible();
  await expect(creatorRow.getByRole('button', { name: '提交审核', exact: true })).toBeVisible();

  await creatorRow.getByRole('button', { name: '提交审核', exact: true }).click();
  await creatorPage.locator('.el-message-box:visible').getByRole('button', { name: '确定', exact: true }).click();
  await expect(creatorPage.getByText('已提交审核')).toBeVisible();
  await expect(creatorRow).toContainText('待审核');
  await expect(creatorRow.getByRole('button', { name: '编辑', exact: true })).toHaveCount(0);
  await expect(creatorRow.getByRole('button', { name: '撤回', exact: true })).toHaveCount(0);

  const reviewerPage = await openSession('city_admin_reviewer', '/#/config/announcement');
  const reviewerRow = targetRow(reviewerPage);
  await reviewerRow.getByRole('button', { name: '通过', exact: true }).click();
  await reviewerPage.locator('.el-message-box:visible').getByRole('button', { name: '确定', exact: true }).click();
  await expect(reviewerPage.getByText('已通过并发布')).toBeVisible();

  await creatorPage.reload();
  await expect(creatorRow).toContainText('已发布');
  await expect(creatorRow.getByRole('button', { name: '编辑', exact: true })).toHaveCount(0);
  await expect(creatorRow.getByRole('button', { name: '撤回', exact: true })).toBeVisible();

  await creatorRow.getByRole('button', { name: '撤回', exact: true }).click();
  await creatorPage.locator('.el-message-box:visible').getByRole('button', { name: '确定', exact: true }).click();
  await expect(creatorPage.getByText('已撤回')).toBeVisible();
  await expect(creatorRow).toContainText('草稿');
  await expect(creatorRow.getByRole('button', { name: '编辑', exact: true })).toBeVisible();
  await expect(creatorRow.getByRole('button', { name: '提交审核', exact: true })).toBeVisible();
  await creatorPage.reload();
});
