import { test, expect } from '../../../../shared/fixture.mjs';

test.use({ app: 'ainong' });

async function readModeAndNotice(page) {
  const formItem = page.locator('.el-form-item').filter({ hasText: '摄像头自动打卡方式' });
  await expect(formItem.locator('.el-select')).toBeVisible();
  const selectedText = (await formItem.locator('.el-select').innerText()).trim();
  const noticeText = (await formItem.locator('p').innerText()).trim();
  return { selectedText, noticeText };
}

test('AN-D03 update auto check-in option and verify reload persistence', async ({ openSession }) => {
  const page = await openSession('depot_admin', '/#/config/checkin-rules');

  const initial = await readModeAndNotice(page);
  expect(initial.selectedText).toContain('仅预约车辆经过打卡');

  await page.locator('.el-form-item', { hasText: '摄像头自动打卡方式' }).locator('.el-select').click();
  await page.locator('.el-select-dropdown__item', { hasText: '所有车辆经过都不打卡' }).click();

  await page.locator('button[type="submit"]', { hasText: '保存打卡规则' }).click();
  await expect(page.getByText('打卡规则已保存')).toBeVisible();

  await page.reload({ waitUntil: 'networkidle' });
  const persisted = await readModeAndNotice(page);
  expect(persisted.selectedText).toContain('所有车辆经过都不打卡');
  expect(persisted.noticeText).toContain('暂停摄像头自动打卡');
});
