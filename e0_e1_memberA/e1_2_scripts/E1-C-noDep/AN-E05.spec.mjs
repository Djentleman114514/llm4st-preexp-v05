import { test, expect } from "../../../shared/fixture.mjs";

test("库点管理员编辑 D1 放号：超限被拒、合法保存并刷新校验", async ({ openSession }) => {
  const page = await openSession("depot_admin", "/#/booking/quota");

  const d1Row = page.locator(".el-table__body-wrapper tbody tr", {
    has: page.getByText("2026-12-08", { exact: true }),
  });
  const d2Row = page.locator(".el-table__body-wrapper tbody tr", {
    has: page.getByText("2026-12-09", { exact: true }),
  });

  // U1: 打开 D1 编辑弹窗
  await d1Row.getByRole("button", { name: "编辑" }).click();
  const dialog = page.getByRole("dialog", { name: "编辑 2026-12-08 的放号" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText("0 / 6", { exact: true })).toBeVisible();
  await expect(dialog.getByText("0 / 2", { exact: true })).toBeVisible();
  await expect(dialog.getByText("8 / 11", { exact: true })).toBeVisible();

  const onlineInputs = dialog.getByRole("spinbutton", { name: "线上配额" });
  await expect(onlineInputs).toHaveCount(2);

  // U2: 线上合计改为 14（8 + 6），保存被拒绝
  await onlineInputs.nth(0).fill("8");
  await onlineInputs.nth(1).fill("6");
  await dialog.getByRole("button", { name: "确定" }).click();
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText(/超过/)).toBeVisible();

  // U3: 线上合计改为 8（6 + 2），保存成功
  await onlineInputs.nth(0).fill("6");
  await onlineInputs.nth(1).fill("2");
  await dialog.getByRole("button", { name: "确定" }).click();
  await expect(dialog).toBeHidden();

  // U4: 刷新后 D1 线上 8、现场 2
  await page.reload();
  const d1After = page.locator(".el-table__body-wrapper tbody tr", {
    has: page.getByText("2026-12-08", { exact: true }),
  });
  await expect(d1After).toContainText("0 / 8");
  await expect(d1After).toContainText("0 / 2");

  // U5: 刷新后 D2 保持初始值 5 / 1
  const d2After = page.locator(".el-table__body-wrapper tbody tr", {
    has: page.getByText("2026-12-09", { exact: true }),
  });
  await expect(d2After).toContainText("0 / 5");
  await expect(d2After).toContainText("0 / 1");
});
