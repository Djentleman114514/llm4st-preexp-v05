import { test, expect } from '../../../shared/fixture.mjs';

test.use({ app: 'ainong' });

const TEST_ROLE_NAME = 'E16权限测试岗';

async function readSelectedCounts(page) {
  const sub = page.locator('.perm-page__main-sub');
  await expect(sub).toContainText(/已选 \d+ \/ \d+ 项/);
  const text = await sub.innerText();
  const match = text.match(/已选\s*(\d+)\s*\/\s*(\d+)\s*项/);
  if (!match) throw new Error(`Unable to parse selected permission count from: ${text}`);
  return { selected: Number(match[1]), total: Number(match[2]), text };
}

test('AN-E16 role permission dirty state, revert, and save persistence', async ({ openSession }) => {
  const page = await openSession('province_admin', '/#/personnel/permission');

  // A1: select target role, wait for role permissions to load, record initial count N, verify buttons disabled
  const roleItem = page.locator('.role-side__item', { hasText: TEST_ROLE_NAME });
  await expect(roleItem).toBeVisible();
  await roleItem.click();
  await expect(page.locator('.perm-grid__items label.el-checkbox.is-checked').first()).toBeVisible();
  await expect(page.locator('.perm-page__main .el-loading-mask')).toHaveCount(0);

  const before = await readSelectedCounts(page);
  expect(before.total).toBeGreaterThan(before.selected);
  const resetBtn = page.getByRole('button', { name: '还原', exact: true });
  const saveBtn = page.getByRole('button', { name: '保存', exact: true });
  await expect(resetBtn).toBeDisabled();
  await expect(saveBtn).toBeDisabled();
  await expect(page.locator('.perm-page__main-sub')).not.toContainText('有未保存的改动');

  // A2 & R1: check one unchecked permission -> dirty + N+1 + enabled; then click 还原 -> N + clean
  const uncheckedItems = page.locator('.perm-grid__items label.el-checkbox:not(.is-checked)');
  await expect(uncheckedItems.first()).toBeVisible();
  const targetLabel = (await uncheckedItems.first().innerText()).trim();
  const targetCheckbox = page.locator('.perm-grid__items label.el-checkbox', { hasText: targetLabel }).first();

  await targetCheckbox.click();
  await expect(page.locator('.perm-page__main-sub')).toContainText(`已选 ${before.selected + 1} / ${before.total} 项`);
  await expect(page.locator('.perm-page__main-sub')).toContainText('（有未保存的改动）');
  await expect(resetBtn).toBeEnabled();
  await expect(saveBtn).toBeEnabled();

  await resetBtn.click();
  await expect(page.locator('.perm-page__main-sub')).toContainText(`已选 ${before.selected} / ${before.total} 项`);
  await expect(page.locator('.perm-page__main-sub')).not.toContainText('有未保存的改动');
  await expect(targetCheckbox).not.toHaveClass(/is-checked/);
  await expect(resetBtn).toBeDisabled();
  await expect(saveBtn).toBeDisabled();

  // A3 & R2: check again, save, reload, re-select role -> persisted as checked and N+1
  await targetCheckbox.click();
  await expect(page.locator('.perm-page__main-sub')).toContainText(`已选 ${before.selected + 1} / ${before.total} 项`);
  await saveBtn.click();

  const confirmBox = page.locator('.el-message-box:visible');
  await expect(confirmBox).toBeVisible();
  await confirmBox.getByRole('button', { name: '确定', exact: true }).click();
  await expect(page.locator('.el-message--success')).toBeVisible();
  await expect(page.locator('.perm-page__main-sub')).not.toContainText('有未保存的改动');
  await expect(saveBtn).toBeDisabled();

  await page.reload();
  await page.locator('.role-side__item', { hasText: TEST_ROLE_NAME }).click();
  await expect(page.locator('.perm-grid__items label.el-checkbox.is-checked').first()).toBeVisible();
  await expect(page.locator('.perm-page__main .el-loading-mask')).toHaveCount(0);
  await expect(page.locator('.perm-page__main-sub')).toContainText(`已选 ${before.selected + 1} / ${before.total} 项`);
  const reloadedTarget = page.locator('.perm-grid__items label.el-checkbox', { hasText: targetLabel }).first();
  await expect(reloadedTarget).toHaveClass(/is-checked/);
});
