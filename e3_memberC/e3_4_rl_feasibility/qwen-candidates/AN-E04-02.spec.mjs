import { test, expect } from "../../../shared/fixture.mjs";

test("设置放号计划并验证配额", async ({ openSession }) => {
  const page = await openSession("depot_admin", "/#/booking/quota");

  // 计算日期 D2 和 D3
  const today = new Date();
  const d2 = new Date(today);
  d2.setDate(today.getDate() + 3); // D2 为今天 +3 天
  const d3 = new Date(today);
  d3.setDate(today.getDate() + 4); // D3 为今天 +4 天

  const formatDateString = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const d2Str = formatDateString(d2);
  const d3Str = formatDateString(d3);

  // 获取 D2 的初始配额值
  const d2Row = page.locator(`.el-table__body-wrapper tbody tr`).filter({ hasText: d2Str });
  const d2OnlineInitial = (await d2Row.locator('td').nth(5).textContent()).trim().split('/')[1].trim();
  const d2OfflineInitial = (await d2Row.locator('td').nth(6).textContent()).trim().split('/')[1].trim();

  // 点击「设置放号」按钮
  await page.getByRole('button', { name: '设置放号' }).click();

  // 选择 D3 作为放号日期
  await page.getByRole('combobox', { name: '放号日期 *' }).click();
  await page.getByRole('option', { name: d3Str }).click();

  // 填写当日最大车辆配额为 11
  await page.getByRole('spinbutton', { name: '当日最大车辆配额' }).fill('11');

  // 添加上午时间段：08:00-10:00，线上 5，现场 2
  await page.getByRole('button', { name: '加上午段' }).click();
  await page.getByRole('combobox', { name: '开始时间' }).first().selectOption('08:00');
  await page.getByRole('combobox', { name: '结束时间' }).first().selectOption('10:00');
  await page.getByRole('spinbutton', { name: '线上配额' }).first().fill('5');
  await page.getByRole('spinbutton', { name: '现场配额' }).first().fill('2');

  // 添加下午时间段：14:00-16:00，线上 3，现场 1
  await page.getByRole('button', { name: '加下午段' }).click();
  await page.getByRole('combobox', { name: '开始时间' }).last().selectOption('14:00');
  await page.getByRole('combobox', { name: '结束时间' }).last().selectOption('16:00');
  await page.getByRole('spinbutton', { name: '线上配额' }).last().fill('3');
  await page.getByRole('spinbutton', { name: '现场配额' }).last().fill('1');

  // 点击确定保存
  await page.getByRole('button', { name: '确定' }).click();

  // 刷新页面
  await page.reload();

  // 验证 D3 的配额信息
  const d3Row = page.locator(`.el-table__body-wrapper tbody tr`).filter({ hasText: d3Str });
  
  // 验证当日最大配额为 11
  const maxQuota = await d3Row.locator('td').nth(4).textContent();
  expect(maxQuota.trim()).toBe('11');

  // 验证线上配额为 8（5+3）
  const onlineQuota = await d3Row.locator('td').nth(5).textContent();
  expect(onlineQuota.trim()).toBe('0 / 8');

  // 验证现场配额为 3（2+1）
  const offlineQuota = await d3Row.locator('td').nth(6).textContent();
  expect(offlineQuota.trim()).toBe('0 / 3');

  // 验证时间段为 2/2 段启用
  const timeSlots = await d3Row.locator('td').nth(7).textContent();
  expect(timeSlots.trim()).toBe('2 / 2 段启用');

  // 验证 D2 的线上/现场配额保持初始值不变
  const d2OnlineFinal = (await d2Row.locator('td').nth(5).textContent()).trim().split('/')[1].trim();
  const d2OfflineFinal = (await d2Row.locator('td').nth(6).textContent()).trim().split('/')[1].trim();
  expect(d2OnlineFinal).toBe(d2OnlineInitial);
  expect(d2OfflineFinal).toBe(d2OfflineInitial);
});
