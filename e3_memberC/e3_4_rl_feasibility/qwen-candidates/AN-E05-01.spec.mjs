import { test, expect } from "../../../shared/fixture.mjs";

test("编辑放号计划并验证配额修改逻辑", async ({ openSession }) => {
  const page = await openSession("depot_admin", "/#/booking/quota");

  // 定位日期 D1（今天 + 2 天）的放号计划行
  const d1Row = page.getByRole("row").filter({ hasText: "2026-12-08" });
  await expect(d1Row).toBeVisible();

  // 点击「编辑」按钮
  const editButton = d1Row.getByRole("button", { name: "编辑" });
  await editButton.click();

  // 验证弹窗标题
  await expect(page.getByRole("heading", { name: "编辑 2026-12-08 的放号" })).toBeVisible();

  // 获取当前线上配额总和（初始为 6）
  const initialOnlineQuota = page.getByText("线上配额（已用/总量） 0 / 6");
  await expect(initialOnlineQuota).toBeVisible();

  // 修改线上配额为 14（超出限制）
  const onlineSpinButton = page.getByRole("spinbutton", { name: "线上配额" }).first();
  await onlineSpinButton.fill("14");

  // 点击保存按钮
  const saveButton = page.getByRole("button", { name: "确定" });
  await saveButton.click();

  // 验证被拒绝并显示提示信息
  await expect(page.getByText("线上配额超出当日最大配额")).toBeVisible();

  // 将线上配额改回 8
  await onlineSpinButton.fill("8");

  // 再次点击保存按钮
  await saveButton.click();

  // 等待弹窗关闭
  await expect(page.getByRole("heading", { name: "编辑 2026-12-08 的放号" })).not.toBeVisible();

  // 刷新页面
  await page.reload();

  // 验证 D1 的线上配额为 8，现场配额仍为 2
  const d1RowAfterRefresh = page.getByRole("row").filter({ hasText: "2026-12-08" });
  await expect(d1RowAfterRefresh.getByText("0 / 8")).toBeVisible(); // 线上配额 8
  await expect(d1RowAfterRefresh.getByText("0 / 2")).toBeVisible(); // 现场配额 2

  // 验证相邻日期 D2 的配额保持初始值不变
  const d2Row = page.getByRole("row").filter({ hasText: "2026-12-09" });
  await expect(d2Row.getByText("0 / 5")).toBeVisible(); // D2 线上配额 5
  await expect(d2Row.getByText("0 / 1")).toBeVisible(); // D2 现场配额 1
});
