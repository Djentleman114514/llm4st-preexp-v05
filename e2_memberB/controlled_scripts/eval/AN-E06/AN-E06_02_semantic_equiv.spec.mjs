import { test, expect } from '../../../../shared/fixture.mjs';

test.use({ app: 'ainong' });

async function pickDropdown(page, selectLocator, optionLabel) {
  await selectLocator.click();
  await page.locator('.el-select-dropdown:visible .el-select-dropdown__item', { hasText: optionLabel }).first().click();
}

test('AN-E06 filter announcements by published status, purchase type and keyword', async ({ openSession }) => {
  const page = await openSession('depot_admin', '/#/config/announcement');

  const tbody = page.locator('.el-table__body');
  await expect(tbody).toContainText('V05夏粮小麦集中收购公告');

  const filterSelects = page.locator('.filter-bar .el-select');
  await pickDropdown(page, filterSelects.nth(0), '已发布');
  await pickDropdown(page, filterSelects.nth(1), '收购公告');
  await page.locator('.filter-bar input[placeholder*="标题"]').fill('夏粮');

  const visibleRows = tbody.locator('tbody tr');
  await expect(visibleRows).toHaveCount(1);

  const texts = await visibleRows.allTextContents();
  expect(texts.length > 0).toBe(true);
  expect(texts.every(t => t.includes('已发布') && t.includes('收购公告') && t.includes('夏粮'))).toBe(true);
  await expect(tbody).toContainText('V05夏粮小麦集中收购公告');
  await expect(tbody).not.toContainText('V05夏粮小麦收购草稿通知');
  await expect(tbody).not.toContainText('V05夏粮托市收购政策信息');
  await expect(tbody).not.toContainText('V05秋粮玉米集中收购公告');
});
