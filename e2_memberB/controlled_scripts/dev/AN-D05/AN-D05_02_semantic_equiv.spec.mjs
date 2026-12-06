import { test, expect } from '../../../../shared/fixture.mjs';

test.use({ app: 'ainong' });

async function getStaffCount(page) {
  const raw = (await page.locator('.el-pagination__total').textContent()) || '';
  return Number(raw.replace(/\D+/g, ''));
}

test('AN-D05 filter staff by position and keyword then reset', async ({ openSession }) => {
  const page = await openSession('depot_admin', '/#/personnel/staff');

  const tableBody = page.locator('.el-table__body');
  const tableRows = tableBody.locator('tbody tr');
  await expect(tableRows.first()).toBeVisible();
  const baseCount = await getStaffCount(page);
  expect(baseCount).toBeGreaterThan(3);

  const searchInput = page.locator('.staff-search input[placeholder*="姓名"]');
  const positionDropdown = page.locator('.staff-search .el-select');
  await positionDropdown.click();
  await page.locator('.el-select-dropdown__item', { hasText: '登记员' }).first().click();
  await searchInput.fill('张明');
  await page.getByRole('button', { name: '查询' }).click();

  await expect(tableRows).toHaveCount(1);
  const visibleRows = await tableRows.allTextContents();
  expect(visibleRows.every(r => r.includes('登记员') && r.includes('张明'))).toBe(true);
  await expect(tableBody).not.toContainText('打卡员');
  await expect(tableBody).not.toContainText('张明涛');

  await page.getByRole('button', { name: '重置' }).click();
  await expect(searchInput).toHaveValue('');
  await expect(positionDropdown).not.toContainText('登记员');
  await expect.poll(() => getStaffCount(page)).toBe(baseCount);
});
