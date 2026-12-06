import { test, expect } from '../../../shared/fixture.mjs';

test.use({ app: 'ainong' });

const BOOKED_ONLY_LABEL = '仅预约车辆经过打卡';
const DISABLED_LABEL = '所有车辆经过都不打卡';
const DISABLED_DESCRIPTION = '本库暂停摄像头自动打卡，打卡员仍可手动录入车牌办理打卡。';

test('AN-D03 camera check-in rule persists after switching to disabled and reloading', async ({ openSession }) => {
  const page = await openSession('depot_admin', '/#/config/checkin-rules');

  const modeItem = page.locator('.el-form-item', { hasText: '摄像头自动打卡方式' });
  const selectTrigger = modeItem.locator('.el-select');
  const description = modeItem.locator('p[aria-live="polite"]');

  // R1: initial state is booked_only
  await expect(selectTrigger).toContainText(BOOKED_ONLY_LABEL);
  await expect(description).toContainText('预约车辆自动打卡');

  // A2: switch to disabled and save
  await selectTrigger.click();
  await page.getByRole('option', { name: DISABLED_LABEL, exact: true }).click();
  await expect(selectTrigger).toContainText(DISABLED_LABEL);
  await expect(description).toHaveText(DISABLED_DESCRIPTION);

  await page.getByRole('button', { name: '保存打卡规则', exact: true }).click();
  await expect(page.getByText('打卡规则已保存')).toBeVisible();

  // A3 & R2: reload and verify persistence + paused auto check-in notice
  await page.reload();
  await expect(modeItem.locator('.el-select')).toContainText(DISABLED_LABEL);
  await expect(modeItem.locator('p[aria-live="polite"]')).toHaveText(DISABLED_DESCRIPTION);
});
