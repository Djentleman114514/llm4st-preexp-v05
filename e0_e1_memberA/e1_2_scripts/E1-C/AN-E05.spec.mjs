import { test, expect } from "../../../shared/fixture.mjs";

test("库点管理员编辑 D1 放号：超限被拒、改回合计 8 保存成功且 D2 不变", async ({ openSession }) => {
  const page = await openSession("depot_admin", "/#/booking/quota");

  const rows = page.locator(".el-table__body-wrapper tbody tr");
  const d1Row = rows.filter({ hasText: "2026-12-08" });
  const d2Row = rows.filter({ hasText: "2026-12-09" });

  // U1: 读取 D1 与 D2 初始值
  await expect(d1Row).toHaveCount(1);
  await expect(d2Row).toHaveCount(1);

  const d1Cells = d1Row.locator("td");
  await expect(d1Cells.nth(4)).toHaveText("11");
  await expect(d1Cells.nth(5)).toHaveText("0 / 6");
  await expect(d1Cells.nth(6)).toHaveText("0 / 2");
  await expect(d1Cells.nth(7)).toContainText("2 / 2 段启用");

  const d2Cells = d2Row.locator("td");
  await expect(d2Cells.nth(4)).toHaveText("11");
  await expect(d2Cells.nth(5)).toHaveText("0 / 5");
  await expect(d2Cells.nth(6)).toHaveText("0 / 1");

  // U2: 打开 D1 编辑弹窗
  await d1Row.getByRole("button", { name: "编辑" }).click();
  const dialog = page.getByRole("dialog", { name: "编辑 2026-12-08 的放号" });
  await expect(dialog).toBeVisible();

  const summaryRow = dialog.locator(".el-table__body tr").filter({ hasText: "线上配额（已用/总量）" });
  await expect(summaryRow).toContainText("0 / 6");
  await expect(summaryRow).toContainText("0 / 2");
  await expect(summaryRow).toContainText("8 / 11");

  const onlineInputs = dialog.getByRole("spinbutton", { name: "线上配额" });
  await expect(onlineInputs).toHaveCount(2);
  await expect(onlineInputs.nth(0)).toHaveValue("4");
  await expect(onlineInputs.nth(1)).toHaveValue("2");

  // U3: 改为合计 14，保存被拒绝
  await onlineInputs.nth(0).fill("10");
  await onlineInputs.nth(1).fill("4");
  await dialog.getByRole("button", { name: "确定" }).click();

  await expect(dialog).toBeVisible();
  await expect(page.locator(".el-message, .el-message-box, .el-notification").first()).toBeVisible();

  // U4: 改为合计 8，保存成功
  await onlineInputs.nth(0).fill("6");
  await onlineInputs.nth(1).fill("2");
  await dialog.getByRole("button", { name: "确定" }).click();
  await expect(dialog).toBeHidden();

  await expect(d1Row.locator("td").nth(5)).toHaveText("0 / 8");

  // U5: 刷新后校验 D1
  await page.reload();
  await expect(d1Row).toHaveCount(1);
  const d1After = d1Row.locator("td");
  await expect(d1After.nth(5)).toHaveText("0 / 8");
  await expect(d1After.nth(6)).toHaveText("0 / 2");
  await expect(d1After.nth(4)).toHaveText("11");

  // U6: 刷新后校验 D2 保持初始值
  await expect(d2Row).toHaveCount(1);
  const d2After = d2Row.locator("td");
  await expect(d2After.nth(4)).toHaveText("11");
  await expect(d2After.nth(5)).toHaveText("0 / 5");
  await expect(d2After.nth(6)).toHaveText("0 / 1");
});
