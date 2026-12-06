import { test, expect } from '../../../../shared/fixture.mjs';

test.use({ app: 'ainong' });

test('AN-E06 filter announcements and check non-empty keyword results', async ({ openSession }) => {
  const page = await openSession('depot_admin', '/#/config/announcement');

  const tableBody = page.locator('.el-table__body');
  await expect(tableBody).toBeVisible();

  const selects = page.locator('.filter-bar .el-select');
  await selects.nth(0).click();
  await page.locator('.el-select-dropdown:visible').getByRole('option', { name: '已发布', exact: true }).click();

  await selects.nth(1).click();
  await page.locator('.el-select-dropdown:visible').getByRole('option', { name: '收购公告', exact: true }).click();

  await page.getByPlaceholder('搜索标题、来源').fill('夏粮');

  const rows = page.locator('.el-table__body tbody tr');
  await expect(rows.first()).toBeVisible();
  expect(await rows.count()).toBeGreaterThan(0);
  await expect(tableBody).toContainText('夏粮');
});
