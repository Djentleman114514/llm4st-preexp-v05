import { test, expect } from "../../../shared/fixture.mjs";

test("库点管理员编辑每日放号：超限被拒、改回后保存成功且相邻日期不受影响", async ({ openSession }) => {
  const page = await openSession("depot_admin", "/#/booking/quota");

  // 1. 页面加载完成，收储点与列表可见
  await expect(page.getByText("东昌府区运河粮库").first()).toBeVisible();

  const rows = page.locator(".el-table__body-wrapper tbody tr");
  await expect(rows).toHaveCount(2);

  const d1Row = rows.filter({ hasText: "2026-12-08" });
  const d2Row = rows.filter({ hasText: "2026-12-09" });
  await expect(d1Row).toHaveCount(1);
  await expect(d2Row).toHaveCount(1);

  // 2. D1 初始值
  await expect(d1Row.locator("td").nth(4)).toHaveText("11");
  await expect(d1Row.locator("td").nth(5)).toHaveText("0 / 6");
  await expect(d1Row.locator("td").nth(6)).toHaveText("0 / 2");
  await expect(d1Row.locator("td").nth(7)).toContainText("2 / 2 段启用");

  // D2 初始值（对照）
  await expect(d2Row.locator("td").nth(4)).toHaveText("11");
  await expect(d2Row.locator("td").nth(5)).toHaveText("0 / 5");
  await expect(d2Row.locator("td").nth(6)).toHaveText("0 / 1");
  await expect(d2Row.locator("td").nth(7)).toContainText("1 / 1 段启用");

  // 3. 打开 D1 编辑对话框
  await d1Row.getByRole("button", { name: "编辑" }).click();

  const dialog = page.getByRole("dialog", { name: "编辑 2026-12-08 的放号" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("heading", { name: "编辑 2026-12-08 的放号" })).toBeVisible();

  await expect(dialog.getByRole("textbox", { name: "收储点 *" })).toHaveValue("东昌府区运河粮库");
  await expect(dialog.getByRole("textbox", { name: "收储点 *" })).toBeDisabled();
  await expect(dialog.getByRole("combobox", { name: "放号日期 *" })).toHaveValue("2026-12-08");
  await expect(dialog.getByRole("combobox", { name: "放号日期 *" })).toBeDisabled();
  await expect(dialog.getByRole("spinbutton", { name: "当日最大车辆配额" })).toHaveValue("11");

  // 配额汇总
  const summaryRow = dialog.locator(".el-table__body tr").filter({ hasText: "线上配额（已用/总量）" });
  await expect(summaryRow).toContainText("0 / 6");
  await expect(summaryRow).toContainText("0 / 2");
  await expect(summaryRow).toContainText("8 / 11");

  // 时间段表两行
  const segRows = dialog.locator(".el-table__body tr").filter({ has: page.getByRole("spinbutton", { name: "线上配额" }) });
  await expect(segRows).toHaveCount(2);

  const morningRow = segRows.filter({ hasText: "上午" });
  const afternoonRow = segRows.filter({ hasText: "下午" });
  await expect(morningRow).toHaveCount(1);
  await expect(afternoonRow).toHaveCount(1);

  const morningOnline = morningRow.getByRole("spinbutton", { name: "线上配额" });
  const morningOnsite = morningRow.getByRole("spinbutton", { name: "现场配额" });
  const afternoonOnline = afternoonRow.getByRole("spinbutton", { name: "线上配额" });
  const afternoonOnsite = afternoonRow.getByRole("spinbutton", { name: "现场配额" });

  await expect(morningOnline).toHaveValue("4");
  await expect(morningOnsite).toHaveValue("1");
  await expect(afternoonOnline).toHaveValue("2");
  await expect(afternoonOnsite).toHaveValue("1");

  await expect(morningRow.getByRole("switch", { name: "启用时段" })).toBeChecked();
  await expect(afternoonRow.getByRole("switch", { name: "启用时段" })).toBeChecked();

  // 4. 线上改为 10 / 4（合计 14）
  await morningOnline.fill("10");
  await afternoonOnline.fill("4");

  await expect(morningOnline).toHaveValue("10");
  await expect(afternoonOnline).toHaveValue("4");
  await expect(summaryRow).toContainText("14");
  await expect(summaryRow).toContainText("16 / 11");

  // 5. 保存被拒绝
  await dialog.getByRole("button", { name: "确定" }).click();

  await expect(dialog).toBeVisible();
  await expect(page.getByText(/超过|不得|不能大于|当日最大/).first()).toBeVisible();

  // 6. 改回 6 / 2（合计 8）
  await morningOnline.fill("6");
  await afternoonOnline.fill("2");

  await expect(morningOnline).toHaveValue("6");
  await expect(afternoonOnline).toHaveValue("2");
  await expect(summaryRow).toContainText("8 / 11");

  // 7. 保存成功
  await dialog.getByRole("button", { name: "确定" }).click();

  await expect(dialog).toBeHidden();

  await expect(d1Row.locator("td").nth(5)).toHaveText("0 / 8");
  await expect(d1Row.locator("td").nth(6)).toHaveText("0 / 2");
  await expect(d1Row.locator("td").nth(4)).toHaveText("11");

  // 8. 刷新后持久化
  await page.reload();
  await expect(page.getByText("东昌府区运河粮库").first()).toBeVisible();

  const rowsAfter = page.locator(".el-table__body-wrapper tbody tr");
  await expect(rowsAfter).toHaveCount(2);

  const d1After = rowsAfter.filter({ hasText: "2026-12-08" });
  const d2After = rowsAfter.filter({ hasText: "2026-12-09" });

  await expect(d1After.locator("td").nth(5)).toHaveText("0 / 8");
  await expect(d1After.locator("td").nth(6)).toHaveText("0 / 2");
  await expect(d1After.locator("td").nth(4)).toHaveText("11");

  // 9. D2 保持初始值
  await expect(d2After.locator("td").nth(4)).toHaveText("11");
  await expect(d2After.locator("td").nth(5)).toHaveText("0 / 5");
  await expect(d2After.locator("td").nth(6)).toHaveText("0 / 1");
  await expect(d2After.locator("td").nth(7)).toContainText("1 / 1 段启用");
});
