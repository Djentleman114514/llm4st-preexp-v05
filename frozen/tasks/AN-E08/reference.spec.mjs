import { test, expect } from '../../../shared/fixture.mjs';

test.use({ app: 'ainong' });

const TARGET_TITLE = 'V05收储点冬季库容维护通知';

function targetRow(page) {
  return page.locator('.el-table__body tbody tr', { hasText: TARGET_TITLE });
}

test('AN-E08 announcement full state machine draft -> pending -> published -> withdrawn draft', async ({ openSession }) => {
  // Session 1: creator submits draft
  const creatorPage = await openSession('depot_admin_creator', '/#/config/announcement');
  const creatorRow = targetRow(creatorPage);
  await expect(creatorRow).toBeVisible();
  await expect(creatorRow).toContainText('草稿');
  await expect(creatorRow.getByRole('button', { name: '编辑', exact: true })).toBeVisible();
  await expect(creatorRow.getByRole('button', { name: '提交审核', exact: true })).toBeVisible();

  await creatorRow.getByRole('button', { name: '提交审核', exact: true }).click();
  const submitBox = creatorPage.locator('.el-message-box:visible');
  await expect(submitBox).toBeVisible();
  await submitBox.getByRole('button', { name: '确定', exact: true }).click();
  await expect(creatorPage.getByText('已提交审核')).toBeVisible();

  // R1: reload session 1 -> pending, edit & withdraw hidden
  await creatorPage.reload();
  await expect(creatorRow).toContainText('待审核');
  await expect(creatorRow.getByRole('button', { name: '编辑', exact: true })).toHaveCount(0);
  await expect(creatorRow.getByRole('button', { name: '撤回', exact: true })).toHaveCount(0);

  // A2: Session 2 reviewer approves pending announcement
  const reviewerPage = await openSession('city_admin_reviewer', '/#/config/announcement');
  const reviewerRow = targetRow(reviewerPage);
  await expect(reviewerRow).toBeVisible();
  await expect(reviewerRow).toContainText('待审核');
  await reviewerRow.getByRole('button', { name: '通过', exact: true }).click();
  const approveBox = reviewerPage.locator('.el-message-box:visible');
  await expect(approveBox).toBeVisible();
  await approveBox.getByRole('button', { name: '确定', exact: true }).click();
  await expect(reviewerPage.getByText('已通过并发布')).toBeVisible();
  await expect(reviewerRow).toContainText('已发布');

  // R2: Session 1 reloads -> published, edit hidden, withdraw visible
  await creatorPage.reload();
  await expect(creatorRow).toContainText('已发布');
  await expect(creatorRow.getByRole('button', { name: '编辑', exact: true })).toHaveCount(0);
  await expect(creatorRow.getByRole('button', { name: '撤回', exact: true })).toBeVisible();

  // A3 & R3: Session 1 withdraws -> reloads -> draft with edit & submit restored
  await creatorRow.getByRole('button', { name: '撤回', exact: true }).click();
  const withdrawBox = creatorPage.locator('.el-message-box:visible');
  await expect(withdrawBox).toBeVisible();
  await withdrawBox.getByRole('button', { name: '确定', exact: true }).click();
  await expect(creatorPage.getByText('已撤回')).toBeVisible();

  await creatorPage.reload();
  await expect(creatorRow).toContainText('草稿');
  await expect(creatorRow.getByRole('button', { name: '编辑', exact: true })).toBeVisible();
  await expect(creatorRow.getByRole('button', { name: '提交审核', exact: true })).toBeVisible();
  await expect(creatorRow.getByRole('button', { name: '撤回', exact: true })).toHaveCount(0);
});
