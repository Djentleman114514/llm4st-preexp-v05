import { test, expect } from '../../../../shared/fixture.mjs';

test.use({ app: 'ainong' });

async function readTotal(page) {
  const text = await page.locator('.el-pagination__total').innerText();
  const match = text.match(/(\d+)/);
  if (!match) throw new Error(`Unable to parse pagination total from: ${text}`);
  return Number(match[1]);
}

test('AN-D05 query staff and check search controls and reset', async ({ openSession }) => {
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

  await expect(roleSelect).toContainText('登记员');
  await expect(keywordInput).toHaveValue('张明');
  await expect(page.locator('.el-table__header')).toContainText('岗位');

  await page.getByRole('button', { name: '重置', exact: true }).click();
  await expect(keywordInput).toHaveValue('');
  await expect(roleSelect).not.toContainText('登记员');
  await expect(page.locator('.el-pagination__total')).toContainText(`共 ${initialTotal} 条`);
});
