import { test, expect } from "../../../shared/fixture.mjs";

test("库点管理员编辑每日放号：超限被拒、改回后保存成功且相邻日期不变", async ({ openSession }) => {
  const page = await openSession("depot_admin", "/#/booking/quota");

  const rowOf = (date) =>
    page.locator(".el-table__body-wrapper tbody tr").filter({ hasText: date });

  const d1 = rowOf("2026-12-08");
  const d2 = rowOf("2026-12-09");

  // Step 1: 定位 D1 与 D2 行
  await expect(d1).toHaveCount(1);
  await expect(d2).toHaveCount(1);

  await expect(d1.locator("td").nth(4)).toContainText("11");
  await expect(d1.locator("td").nth(5)).toContainText("0 / 6");
  await expect(d1.locator("td").nth(6)).toContainText("0 / 2");
  await expect(d1.locator("td").nth(7)).toContainText("2 / 2 段启用");
  await expect(d1.getByRole("button", { name: "编辑" })).toBeVisible();

  await expect(d2.locator("td").nth(4)).toContainText("11");
  await expect(d2.locator("td").nth(5)).toContainText("0 / 5");
  await expect(d2.locator("td").nth(6)).toContainText("0 / 1");

  // Step 2: 打开 D1 编辑对话框
  await d1.getByRole("button", { name: "编辑" }).click();

  const dialog = page.getByRole("dialog", { name: "编辑 2026-12-08 的放号" });
  await expect(dialog).toBeVisible();

  await expect(dialog.getByText("0 / 6")).toBeVisible();
  await expect(dialog.getByText("0 / 2")).toBeVisible();
  await expect(dialog.getByText("8 / 11")).toBeVisible();

  const onlineInputs = dialog.getByRole("spinbutton", { name: "线上配额" });
  const onsiteInputs = dialog.getByRole("spinbutton", { name: "现场配额" });
  await expect(onlineInputs).toHaveCount(2);
  await expect(onsiteInputs).toHaveCount(2);

  await expect(onlineInputs.nth(0)).toHaveValue("4");
  await expect(onlineInputs.nth(1)).toHaveValue("2");
  await expect(onsiteInputs.nth(0)).toHaveValue("1");
  await expect(onsiteInputs.nth(1)).toHaveValue("1");

  const switches = dialog.getByRole("switch", { name: "启用时段" });
  await expect(switches).toHaveCount(2);
  await expect(switches.nth(0)).toBeChecked();
  await expect(switches.nth(1)).toBeChecked();

  // Step 3: 线上合计改为 14，保存应被拒绝
  await onlineInputs.nth(0).fill("8");
  await onlineInputs.nth(1).fill("6");
  await dialog.getByRole("button", { name: "确定" }).click();

  await expect(dialog).toBeVisible();
  await expect(page.getByText(/超过当日最大车辆配额/)).toBeVisible();

  // Step 4: 线上合计改为 8，保存成功
  await onlineInputs.nth(0).fill("5");
  await onlineInputs.nth(1).fill("3");

  await expect(dialog.getByText("0 / 8")).toBeVisible();
  await expect(dialog.getByText("10 / 11")).toBeVisible();

  await dialog.getByRole("button", { name: "确定" }).click();

  await expect(dialog).toBeHidden();

  // Step 5: 刷新后校验 D1 与 D2
  await page.reload();

  const d1After = rowOf("2026-12-08");
  const d2After = rowOf("2026-12-09");

  await expect(d1After).toHaveCount(1);
  await expect(d2After).toHaveCount(1);

  await expect(d1After.locator("td").nth(4)).toContainText("11");
  await expect(d1After.locator("td").nth(5)).toContainText("0 / 8");
  await expect(d1After.locator("td").nth(6)).toContainText("0 / 2");
  await expect(d1After.locator("td").nth(7)).toContainText("2 / 2 段启用");

  await expect(d2After.locator("td").nth(4)).toContainText("11");
  await expect(d2After.locator("td").nth(5)).toContainText("0 / 5");
  await expect(d2After.locator("td").nth(6)).toContainText("0 / 1");
  await expect(d2After.locator("td").nth(7)).toContainText("1 / 1 段启用");
});
