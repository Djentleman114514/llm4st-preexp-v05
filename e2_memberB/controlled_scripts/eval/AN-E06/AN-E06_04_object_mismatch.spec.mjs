import { test, expect } from '../../../../shared/fixture.mjs';

test.use({ app: 'ainong' });

const POLICY_TITLE = 'V05夏粮托市收购政策信息';

test('AN-E06 filter announcements by status, category and keyword', async ({ openSession }) => {
  const page = await openSession('depot_admin', '/#/config/announcement');

  const tableBody = page.locator('.el-table__body');
  await expect(tableBody).toContainText(POLICY_TITLE);

  const selects = page.locator('.filter-bar .el-select');
  await selects.nth(0).click();
  await page.locator('.el-select-dropdown:visible').getByRole('option', { name: '已发布', exact: true }).click();

  await selects.nth(1).click();
  await page.locator('.el-select-dropdown:visible').getByRole('option', { name: '政策信息', exact: true }).click();

  await page.getByPlaceholder('搜索标题、来源').fill('夏粮');

  const rows = page.locator('.el-table__body tbody tr');
  await expect(rows).toHaveCount(1);
  const rowTexts = await rows.allInnerTexts();
  for (const text of rowTexts) {
    expect(text).toContain('已发布');
    expect(text).toContain('政策信息');
    expect(text).toContain('夏粮');
  }
  await expect(tableBody).toContainText(POLICY_TITLE);
});
