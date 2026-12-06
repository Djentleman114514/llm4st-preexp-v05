import { test, expect } from '../../../../shared/fixture.mjs';

test.use({ app: 'ainong' });

async function inspectQueueRow(page, plateNo) {
  const tr = page.locator('.el-table__body tbody tr').filter({ hasText: plateNo }).first();
  await expect(tr).toBeVisible();
  const state = ((await tr.locator('td').nth(7).textContent()) || '').trim();
  const passCell = ((await tr.locator('td').nth(8).textContent()) || '').trim();
  const count = Number(passCell.split('/')[0].trim());
  return { state, count };
}

test('AN-E09 call and pass vehicle one without affecting vehicle two', async ({ openSession }) => {
  const page = await openSession('staff_register', '/#/booking/queue');
  const firstPlate = '鲁PB0901';
  const secondPlate = '鲁PB0902';

  const initFirst = await inspectQueueRow(page, firstPlate);
  const initSecond = await inspectQueueRow(page, secondPlate);
  expect(initFirst.state).toStrictEqual('排队中');
  expect(initSecond.state).toStrictEqual('排队中');

  const rowFirst = page.locator('.el-table__body tbody tr', { hasText: firstPlate });
  await rowFirst.getByRole('button', { name: '叫号' }).click();
  await expect(rowFirst.locator('td').nth(7)).toContainText('已叫号');

  await rowFirst.getByRole('button', { name: '过号' }).click();
  const dlg = page.locator('.el-message-box:visible');
  await expect(dlg).toBeVisible();
  await dlg.getByRole('button', { name: '确认过号' }).click();
  await expect(page.locator('.el-message').getByText(/已过号/)).toBeVisible();

  await page.reload({ waitUntil: 'networkidle' });
  const finalFirst = await inspectQueueRow(page, firstPlate);
  const finalSecond = await inspectQueueRow(page, secondPlate);

  expect(finalFirst.count - initFirst.count).toStrictEqual(1);
  expect(finalSecond).toStrictEqual(initSecond);
});
