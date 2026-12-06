import { test, expect } from '../../../../shared/fixture.mjs';

test.use({ app: 'ainong' });

const BOOKED_ONLY_LABEL = '仅预约车辆经过打卡';
const WRONG_OPTION_LABEL = '所有车辆经过都打卡';

test('AN-D03 switch check-in mode and verify reload', async ({ openSession }) => {
  const page = await openSession('depot_admin', '/#/config/checkin-rules');

  const modeItem = page.locator('.el-form-item', { hasText: '摄像头自动打卡方式' });
  const selectTrigger = modeItem.locator('.el-select');
  const description = modeItem.locator('p[aria-live="polite"]');

  await expect(selectTrigger).toContainText(BOOKED_ONLY_LABEL);

  await selectTrigger.click();
  await page.getByRole('option', { name: WRONG_OPTION_LABEL, exact: true }).click();
  await expect(selectTrigger).toContainText(WRONG_OPTION_LABEL);

  await page.getByRole('button', { name: '保存打卡规则', exact: true }).click();
  await expect(page.getByText('打卡规则已保存')).toBeVisible();

  await page.reload();
  await expect(modeItem.locator('.el-select')).toContainText(WRONG_OPTION_LABEL);
  await expect(description).toBeVisible();
});
