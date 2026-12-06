import { test, expect } from '../../../../shared/fixture.mjs';

test.use({ app: 'ainong' });

const TARGET_TITLE = 'V05收储点冬季库容维护通知';
const OTHER_PUBLISHED = 'V05夏粮小麦集中收购公告';
const OTHER_DRAFT = 'V05夏粮小麦收购草稿通知';

function rowByTitle(page, title) {
  return page.locator('.el-table__body tbody tr', { hasText: title });
}

test('AN-E08 submit, approve and withdraw announcement', async ({ openSession }) => {
  const creatorPage = await openSession('depot_admin_creator', '/#/config/announcement');
  const creatorRow = rowByTitle(creatorPage, TARGET_TITLE);
  await expect(creatorRow).toContainText('草稿');

  await creatorRow.getByRole('button', { name: '提交审核', exact: true }).click();
  await creatorPage.locator('.el-message-box:visible').getByRole('button', { name: '确定', exact: true }).click();
  await expect(creatorPage.getByText('已提交审核')).toBeVisible();

  await creatorPage.reload();
  await expect(creatorRow).toContainText('待审核');

  const reviewerPage = await openSession('city_admin_reviewer', '/#/config/announcement');
  const reviewerRow = rowByTitle(reviewerPage, TARGET_TITLE);
  await reviewerRow.getByRole('button', { name: '通过', exact: true }).click();
  await reviewerPage.locator('.el-message-box:visible').getByRole('button', { name: '确定', exact: true }).click();
  await expect(reviewerPage.getByText('已通过并发布')).toBeVisible();

  await creatorPage.reload();
  const wrongPublishedRow = rowByTitle(creatorPage, OTHER_PUBLISHED);
  await expect(wrongPublishedRow).toContainText('已发布');
  await expect(wrongPublishedRow.getByRole('button', { name: '编辑', exact: true })).toHaveCount(0);
  await expect(wrongPublishedRow.getByRole('button', { name: '撤回', exact: true })).toBeVisible();

  await creatorRow.getByRole('button', { name: '撤回', exact: true }).click();
  await creatorPage.locator('.el-message-box:visible').getByRole('button', { name: '确定', exact: true }).click();
  await expect(creatorPage.getByText('已撤回')).toBeVisible();

  await creatorPage.reload();
  const wrongDraftRow = rowByTitle(creatorPage, OTHER_DRAFT);
  await expect(wrongDraftRow).toContainText('草稿');
  await expect(wrongDraftRow.getByRole('button', { name: '编辑', exact: true })).toBeVisible();
  await expect(wrongDraftRow.getByRole('button', { name: '提交审核', exact: true })).toBeVisible();
});
