import { test, expect } from '../../../shared/fixture.mjs';

test.use({ app: 'ainong' });

const ENTERPRISE_A = '东昌府宏丰粮贸有限公司';
const ENTERPRISE_B = '聊城润田农业发展有限公司';
const INVALID_ENTERPRISE = '非法信用代码测试企业';

async function readEnterpriseLimits(page, enterpriseName) {
  const row = page.locator('.el-table__body tbody tr', { hasText: enterpriseName });
  await expect(row).toBeVisible();
  await row.getByRole('button', { name: '查看及配置', exact: true }).click();

  const dialog = page.locator('.el-dialog:visible');
  await expect(dialog).toBeVisible();
  const annualInput = dialog.getByLabel('年度售粮上限（吨）');
  const dailyInput = dialog.getByLabel('每日预约车次上限');
  await expect(annualInput).toBeVisible();
  await expect(dailyInput).toBeVisible();

  const annual = Number(await annualInput.inputValue());
  const daily = Number(await dailyInput.inputValue());
  await dialog.getByRole('button', { name: '关闭', exact: true }).click();
  await expect(dialog).toBeHidden();
  return { annual, daily };
}

test('AN-E07 invalid credit code is blocked and enterprise A limit update leaves enterprise B unchanged', async ({ openSession }) => {
  const page = await openSession('depot_admin', '/#/personnel/enterprise-customers');

  const tableBody = page.locator('.el-table__body');
  await expect(tableBody).toContainText(ENTERPRISE_A);
  await expect(tableBody).toContainText(ENTERPRISE_B);

  // A1 & R1: invalid credit code length triggers warning and does not create record
  await page.getByRole('button', { name: '新增企业', exact: true }).click();
  const createDialog = page.locator('.el-dialog:visible');
  await expect(createDialog).toBeVisible();
  await createDialog.locator('.el-form-item', { hasText: '企业名称' }).locator('input').fill(INVALID_ENTERPRISE);
  await createDialog.getByPlaceholder('填写营业执照上的 18 位代码').fill('12345');
  await createDialog.getByRole('button', { name: '保存企业', exact: true }).click();

  await expect(page.getByText('请填写企业名称和营业执照上的 18 位统一社会信用代码')).toBeVisible();
  await createDialog.getByRole('button', { name: '关闭', exact: true }).click();
  await expect(createDialog).toBeHidden();
  await expect(tableBody).not.toContainText(INVALID_ENTERPRISE);

  // A2: record baseline limits for enterprise B
  const beforeB = await readEnterpriseLimits(page, ENTERPRISE_B);
  expect(Number.isFinite(beforeB.annual) && beforeB.annual > 0).toBe(true);
  expect(Number.isInteger(beforeB.daily) && beforeB.daily > 0).toBe(true);

  // A3: update enterprise A limits to 500 and 8
  const rowA = page.locator('.el-table__body tbody tr', { hasText: ENTERPRISE_A });
  await rowA.getByRole('button', { name: '查看及配置', exact: true }).click();
  const editDialog = page.locator('.el-dialog:visible');
  await expect(editDialog).toBeVisible();
  const annualInput = editDialog.getByLabel('年度售粮上限（吨）');
  const dailyInput = editDialog.getByLabel('每日预约车次上限');
  await annualInput.fill('500');
  await dailyInput.fill('8');
  await editDialog.getByRole('button', { name: '保存限额', exact: true }).click();
  await expect(page.getByText('企业限额已保存')).toBeVisible();
  await expect(editDialog).toBeHidden();

  // Reload and verify R2 (enterprise A = 500, 8) and R3 (enterprise B unchanged)
  await page.reload();
  await expect(tableBody).toContainText(ENTERPRISE_A);
  await expect(tableBody).toContainText(ENTERPRISE_B);
  await expect(tableBody).not.toContainText(INVALID_ENTERPRISE);

  const afterA = await readEnterpriseLimits(page, ENTERPRISE_A);
  expect(afterA.annual).toBe(500);
  expect(afterA.daily).toBe(8);

  const afterB = await readEnterpriseLimits(page, ENTERPRISE_B);
  expect(afterB.annual).toBe(beforeB.annual);
  expect(afterB.daily).toBe(beforeB.daily);
});
