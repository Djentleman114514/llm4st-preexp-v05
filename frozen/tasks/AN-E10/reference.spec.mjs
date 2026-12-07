import { test, expect } from '../../../shared/fixture.mjs';

test('AN-E10 manually records a no-show for the selected appointment and order', async ({ openSession }) => {
  const appointmentId = process.env.LLM4ST_E10_APPOINTMENT_ID;
  const orderId = process.env.LLM4ST_E10_ORDER_ID;
  const orderNo = process.env.LLM4ST_E10_ORDER_NO;
  if (!appointmentId || !orderId || !orderNo) {
    throw new Error('Set the AN-E10 appointment ID, order ID, and order number from the local synthetic seed');
  }

  const page = await openSession('depot_admin', '/#/booking/control');
  await page.getByRole('tab', { name: '爽约记录', exact: true }).click();
  const rows = page.locator('.noshow-pane .el-table__body-wrapper tbody tr');
  const initialCount = await rows.count();

  await page.getByRole('button', { name: '人工标记爽约', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: '人工标记爽约' });
  await expect(dialog).toBeVisible();

  await dialog.locator('.el-form-item').filter({ hasText: '预约单 ID' }).locator('input').fill(appointmentId);
  await dialog.locator('.el-form-item').filter({ hasText: '承运单 ID' }).locator('input').fill(orderId);
  await dialog.locator('.el-form-item').filter({ hasText: '爽约原因' }).locator('.el-select').click();
  await page.getByRole('option', { name: '预约时段未到场', exact: true }).click();
  await dialog.locator('.el-form-item').filter({ hasText: '说明' }).locator('textarea').fill('车辆未在预约时段到场，经现场登记确认。');
  await dialog.getByRole('button', { name: '确认标记', exact: true }).click();

  await expect(dialog).toBeHidden();
  await page.reload();
  await page.getByRole('tab', { name: '爽约记录', exact: true }).click();
  await expect.poll(() => rows.count()).toBe(initialCount + 1);

  const createdRow = page.locator('.noshow-pane .el-table__body-wrapper tbody tr').filter({ hasText: orderNo });
  await expect(createdRow).toHaveCount(1);
  await expect(createdRow).toContainText('预约时段未到场');
  await expect(createdRow).toContainText('人工');
});
