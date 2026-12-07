import { test, expect } from '../../../../shared/fixture.mjs';

test.use({ app: 'ainong' });

async function readTotal(page) {
  const text = await page.locator('.el-pagination__total').innerText();
  const match = text.match(/(\d+)/);
  if (!match) throw new Error(`Unable to parse pagination total from: ${text}`);
  return Number(match[1]);
}

test('AN-D05 filter staff by role and keyword then click reset', async ({ openSession }) => {
  const page = await openSession('depot_admin', '/#/personnel/staff');

  const rows = page.locator('.el-table__body tbody tr');
  await expect(page.locator('.el-pagination__total')).toContainText(/\d+/);
  await expect(rows.first()).toBeVisible();
  const initialTotal = await readTotal(page);
  expect(initialTotal).toBeGreaterThanOrEqual(4);

  const roleSelect = page.locator('.staff-search .el-select');
  await roleSelect.click();
  await page.getByRole('option', { name: '登记员', exact: true }).click();

  const keywordInput = page.getByPlaceholder('搜索姓名、手机号或账号');
  await keywordInput.fill('张明');
  await page.getByRole('button', { name: '查询', exact: true }).click();

  await expect(rows).toHaveCount(1);
  const filteredTexts = await rows.allInnerTexts();
  for (const rowText of filteredTexts) {
    expect(rowText).toContain('登记员');
    expect(rowText).toContain('张明');
  }
  await expect(page.locator('.el-table__body')).not.toContainText('张明涛');

  await page.getByRole('button', { name: '重置', exact: true }).click();
  await expect(rows.first()).toBeVisible();
});
