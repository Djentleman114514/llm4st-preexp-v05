import { test, expect } from '../../../../shared/fixture.mjs';

test.use({ app: 'ainong' });

async function fetchQuotaValues(page, companyName) {
  const tr = page.locator('.el-table__body tbody tr').filter({ hasText: companyName }).first();
  await tr.getByRole('button', { name: '查看及配置' }).click();
  const dlg = page.locator('.el-dialog:visible');
  await expect(dlg).toBeVisible();
  const yearly = await dlg.getByLabel('年度售粮上限（吨）').inputValue();
  const perDay = await dlg.getByLabel('每日预约车次上限').inputValue();
  await dlg.getByRole('button', { name: '关闭', exact: true }).click();
  await expect(dlg).toBeHidden();
  return { yearly: Number(yearly), perDay: Number(perDay) };
}

test('AN-E07 validate enterprise credit code and update enterprise A quotas without touching B', async ({ openSession }) => {
  const page = await openSession('depot_admin', '/#/personnel/enterprise-customers');
  const tbody = page.locator('.el-table__body');
  await expect(tbody).toContainText('东昌府宏丰粮贸有限公司');
  await expect(tbody).toContainText('聊城润田农业发展有限公司');

  await page.getByRole('button', { name: '新增企业' }).click();
  const addDlg = page.locator('.el-dialog:visible');
  await addDlg.locator('.el-form-item', { hasText: '企业名称' }).locator('input').fill('短代码拦截企业');
  await addDlg.getByPlaceholder('填写营业执照上的 18 位代码').fill('91371500');
  await addDlg.getByRole('button', { name: '保存企业' }).click();
  await expect(page.getByText(/18 位统一社会信用代码/)).toBeVisible();
  await addDlg.getByRole('button', { name: '关闭', exact: true }).click();
  await expect(addDlg).toBeHidden();
  await expect(tbody).not.toContainText('短代码拦截企业');

  const baselineB = await fetchQuotaValues(page, '聊城润田农业发展有限公司');

  await tbody.locator('tbody tr', { hasText: '东昌府宏丰粮贸有限公司' }).getByRole('button', { name: '查看及配置' }).click();
  const cfgDlg = page.locator('.el-dialog:visible');
  await cfgDlg.getByLabel('年度售粮上限（吨）').fill('500');
  await cfgDlg.getByLabel('每日预约车次上限').fill('8');
  await cfgDlg.getByRole('button', { name: '保存限额' }).click();
  await expect(page.getByText('企业限额已保存')).toBeVisible();
  await expect(cfgDlg).toBeHidden();

  await page.reload({ waitUntil: 'networkidle' });
  await expect(tbody).not.toContainText('短代码拦截企业');

  const updatedA = await fetchQuotaValues(page, '东昌府宏丰粮贸有限公司');
  expect(updatedA).toStrictEqual({ yearly: 500, perDay: 8 });

  const persistedB = await fetchQuotaValues(page, '聊城润田农业发展有限公司');
  expect(persistedB).toStrictEqual(baselineB);
});
