import { test, expect } from '../../../shared/fixture.mjs';

test.use({ app: 'ainong' });

const PLATE_V1 = '鲁PB0901';
const PLATE_V2 = '鲁PB0902';

function vehicleRow(page, plate) {
  return page.locator('.el-table__body tbody tr', { hasText: plate });
}

async function readVehicleState(page, plate) {
  const row = vehicleRow(page, plate);
  await expect(row).toBeVisible();
  // Column indices in BookingQueue table: 7 = 状态 (0-based), 8 = 过号次数
  const statusText = (await row.locator('td').nth(7).innerText()).trim();
  const passText = (await row.locator('td').nth(8).innerText()).trim();
  const match = passText.match(/^(\d+)/);
  if (!match) throw new Error(`Unable to parse pass_count from cell text: ${passText}`);
  return { status: statusText, passCount: Number(match[1]) };
}

test('AN-E09 call then pass V1 increments V1 pass_count by 1 while keeping V2 unchanged', async ({ openSession }) => {
  const page = await openSession('staff_register', '/#/booking/queue');

  // A1: record initial status and pass_count for V1 and V2
  const v1Before = await readVehicleState(page, PLATE_V1);
  const v2Before = await readVehicleState(page, PLATE_V2);
  expect(v1Before.status).toBe('排队中');
  expect(v2Before.status).toBe('排队中');

  // A2 & R1: call V1 and verify status transitions to 已叫号
  await vehicleRow(page, PLATE_V1).getByRole('button', { name: '叫号', exact: true }).click();
  await expect(page.locator('.el-message').getByText(/已叫号/)).toBeVisible();
  await expect(vehicleRow(page, PLATE_V1).locator('td').nth(7)).toContainText('已叫号');

  // Pass V1 and confirm dialog
  await vehicleRow(page, PLATE_V1).getByRole('button', { name: '过号', exact: true }).click();
  const confirmBox = page.locator('.el-message-box:visible');
  await expect(confirmBox).toBeVisible();
  await confirmBox.getByRole('button', { name: '确认过号', exact: true }).click();
  await expect(page.locator('.el-message').getByText(/已过号/)).toBeVisible();

  // A3, R2 & R3: reload and verify V1 pass_count == before + 1 and V2 unchanged
  await page.reload();
  const v1After = await readVehicleState(page, PLATE_V1);
  const v2After = await readVehicleState(page, PLATE_V2);

  expect(v1After.passCount).toBe(v1Before.passCount + 1);
  expect(v2After.status).toBe(v2Before.status);
  expect(v2After.passCount).toBe(v2Before.passCount);
});
