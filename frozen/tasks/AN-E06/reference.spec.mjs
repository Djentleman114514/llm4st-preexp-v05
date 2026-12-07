import { test, expect } from '../../../shared/fixture.mjs';

test.use({ app: 'ainong' });

const TARGET_TITLE = 'V05夏粮小麦集中收购公告';
const DISTRACTORS = [
  'V05夏粮小麦收购草稿通知',
  'V05夏粮托市收购政策信息',
  'V05秋粮玉米集中收购公告',
];

test('AN-E06 announcement triple-condition filter returns exact intersection and excludes all distractors', async ({ openSession }) => {
  const page = await openSession('depot_admin', '/#/config/announcement');

  const tableBody = page.locator('.el-table__body');
  await expect(tableBody).toContainText(TARGET_TITLE);
  for (const distractor of DISTRACTORS) {
    await expect(tableBody).toContainText(distractor);
  }

  // A1: combine status=已发布, category=收购公告, keyword=夏粮
  const selects = page.locator('.filter-bar .el-select');
  await selects.nth(0).click();
  await page.locator('.el-select-dropdown:visible').getByRole('option', { name: '已发布', exact: true }).click();

  await selects.nth(1).click();
  await page.locator('.el-select-dropdown:visible').getByRole('option', { name: '收购公告', exact: true }).click();

  await page.getByPlaceholder('搜索标题、来源').fill('夏粮');

  // R1 & R2: exact intersection only
  const rows = page.locator('.el-table__body tbody tr');
  await expect(rows).toHaveCount(1);
  await expect(tableBody).toContainText(TARGET_TITLE);

  const rowTexts = await rows.allInnerTexts();
  for (const text of rowTexts) {
    expect(text).toContain('已发布');
    expect(text).toContain('收购公告');
    expect(text).toContain('夏粮');
  }
  for (const distractor of DISTRACTORS) {
    await expect(tableBody).not.toContainText(distractor);
  }
});
