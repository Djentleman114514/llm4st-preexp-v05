import { test, expect } from '../../../shared/fixture.mjs';

test('AN-E11 解除目标用户的预约限制并保留另一条限制', async ({ openSession }) => {
  const page = await openSession('depot_admin', '/#/booking/control');
  const restrictionTab = page.getByRole('tab', { name: '预约限制', exact: true });
  const pane = page.getByRole('tabpanel', { name: '预约限制' });
  const active = pane.getByRole('radio', { name: '生效中', exact: true });
  const target = pane.getByRole('row').filter({ hasText: '陆明远' });
  const other = pane.getByRole('row').filter({ hasText: '蒋文博' });

  await restrictionTab.click();
  await expect(active).toBeChecked();
  await expect(target.getByRole('cell', { name: '生效中', exact: true })).toBeVisible();
  await expect(other.getByRole('cell', { name: '生效中', exact: true })).toBeVisible();
  await target.getByRole('button', { name: '解除', exact: true }).click();
  const dialog = page.locator('.el-message-box:visible');
  await dialog.getByPlaceholder('填写解除原因').fill('现场核对完成，同意解除');
  await dialog.getByRole('button', { name: '确认解除' }).click();
  await expect(page.getByText('已解除限制', { exact: true })).toBeVisible();

  await page.reload();
  await restrictionTab.click();
  await expect(active).toBeChecked();
  await expect(other.getByRole('cell', { name: '生效中', exact: true })).toBeVisible();
  await expect(target).toHaveCount(0);

  await pane.getByText('全部（含已解除/已过期）', { exact: true }).click();
  await expect(target.getByRole('cell', { name: '已解除', exact: true })).toBeVisible();
});
