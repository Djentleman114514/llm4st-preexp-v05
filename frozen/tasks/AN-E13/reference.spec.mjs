import { test, expect } from '../../../shared/fixture.mjs';

test('AN-E13 冻结和确认风险事件仅为被冻用户建立限制', async ({ openSession }) => {
  const page = await openSession('depot_admin', '/#/booking/control');
  const riskTab = page.getByRole('tab', { name: '风险事件', exact: true });
  const risk = page.getByRole('tabpanel', { name: '风险事件' });
  const first = risk.getByRole('row').filter({ hasText: '周景川' });
  const second = risk.getByRole('row').filter({ hasText: '沈立新' });
  const dialog = page.locator('.el-message-box:visible');

  await riskTab.click();
  await expect(first.getByRole('cell', { name: '待处置', exact: true })).toBeVisible();
  await expect(second.getByRole('cell', { name: '待处置', exact: true })).toBeVisible();
  await first.getByRole('button', { name: '冻结', exact: true }).click();
  await dialog.getByPlaceholder('填写处置说明').fill('完成复核，保留预约限制');
  await dialog.getByRole('button', { name: '仍然冻结', exact: true }).click();
  await expect(page.getByText('已冻结', { exact: true }).filter({ visible: true }).last()).toBeVisible();
  await expect(first).toHaveCount(0);

  await second.getByRole('button', { name: '确认', exact: true }).click();
  await dialog.getByPlaceholder('填写处置说明').fill('完成核对，记录风险事件');
  await dialog.getByRole('button', { name: '确认', exact: true }).click();
  await expect(second).toHaveCount(0);

  await page.reload();
  await riskTab.click();
  await risk.getByText('全部', { exact: true }).click();
  await expect(first.getByRole('cell', { name: '已冻结', exact: true })).toBeVisible();
  await expect(second.getByRole('cell', { name: '已确认', exact: true })).toBeVisible();

  await page.getByRole('tab', { name: '预约限制', exact: true }).click();
  const restriction = page.getByRole('tabpanel', { name: '预约限制' });
  await expect(restriction.getByRole('radio', { name: '生效中', exact: true })).toBeChecked();
  const target = restriction.getByRole('row').filter({ hasText: '周景川' });
  await expect(target.getByRole('cell', { name: '生效中', exact: true })).toBeVisible();
  await expect(restriction.getByRole('row').filter({ hasText: '沈立新' })).toHaveCount(0);
});
