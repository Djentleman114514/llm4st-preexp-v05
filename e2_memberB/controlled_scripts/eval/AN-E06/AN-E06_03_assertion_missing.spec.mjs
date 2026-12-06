import { test, expect } from '../../../../shared/fixture.mjs';

test.use({ app: 'ainong' });

const TARGET_TITLE = 'V05夏粮小麦集中收购公告';

test('AN-E06 filter announcements and confirm target appears', async ({ openSession }) => {
  const page = await openSession('depot_admin', '/#/config/announcement');

  const tableBody = page.locator('.el-table__body');
  await expect(tableBody).toContainText(TARGET_TITLE);

  const selects = page.locator('.filter-bar .el-select');
  await selects.nth(0).click();
  await page.locator('.el-select-dropdown:visible').getByRole('option', { name: '已发布', exact: true }).click();

  await selects.nth(1).click();
  await page.locator('.el-select-dropdown:visible').getByRole('option', { name: '收购公告', exact: true }).click();

  await page.getByPlaceholder('搜索标题、来源').fill('夏粮');

  await expect(tableBody).toContainText(TARGET_TITLE);
});
