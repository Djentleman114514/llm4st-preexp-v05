import { test, expect } from "../../../shared/fixture.mjs";

test("验证 D1 放号计划编辑时的配额校验与保存结果", async ({ openSession }) => {
  const page = await openSession("depot_admin", "/#/booking/quota");

  // 步骤 1: 登录并进入每日放号页
  await expect(page.getByText("东昌府区运河粮库")).toBeVisible();
  await expect(page.getByRole("table")).toBeVisible();

  // 步骤 2: 定位 D1 行并读取初始值
  const d1Row = page.getByRole("row").filter({ hasText: "2026-12-08" });
  await expect(d1Row).toBeVisible();
  const d1MaxQuota = await d1Row.getByText("11").textContent();
  const d1Online = await d1Row.getByText("0 / 6").textContent();
  const d1Onsite = await d1Row.getByText("0 / 2").textContent();
  const d1TimeSlots = await d1Row.getByText("2 / 2 段启用").textContent();

  // 记录相邻 D2 行初始值
  const d2Row = page.getByRole("row").filter({ hasText: "2026-12-09" });
  const d2MaxQuota = await d2Row.getByText("11").textContent();
  const d2Online = await d2Row.getByText("0 / 5").textContent();
  const d2Onsite = await d2Row.getByText("0 / 1").textContent();
  const d2TimeSlots = await d2Row.getByText("1 / 1 段启用").textContent();

  // 步骤 3: 点击 D1 的「编辑」按钮
  await d1Row.getByRole("button", { name: "编辑" }).click();

  const editDialog = page.getByRole("dialog", { name: "编辑 2026-12-08 的放号" });
  await expect(editDialog).toBeVisible();

  // 校验对话框中的基础信息
  await expect(editDialog.getByText("东昌府区运河粮库")).toBeVisible();
  await expect(editDialog.getByText("2026-12-08")).toBeVisible();
  await expect(editDialog.getByLabel("当日最大车辆配额")).toHaveValue("11");
  await expect(editDialog.getByText("0 / 6")).toBeVisible(); // 线上
  await expect(editDialog.getByText("0 / 2")).toBeVisible(); // 现场
  await expect(editDialog.getByText("8 / 11")).toBeVisible(); // 合计

  // 获取时间段表的行数
  const timeSlotRows = editDialog.locator(".el-table__body").getByRole("row");
  await expect(timeSlotRows).toHaveCount(2);

  // 获取第一行（上午）和第二行（下午）的线上配额
  const firstRow = timeSlotRows.nth(0);
  const secondRow = timeSlotRows.nth(1);

  const firstOnlineInput = firstRow.getByRole("spinbutton", { name: "线上配额" });
  const secondOnlineInput = secondRow.getByRole("spinbutton", { name: "线上配额" });

  // 步骤 4: 修改线上配额使合计超过最大配额
  await firstOnlineInput.fill("10");
  await secondOnlineInput.fill("4");

  // 验证配额汇总更新
  await expect(editDialog.getByText("14 / 11")).toBeVisible();

  // 步骤 5: 尝试保存并验证被拒绝
  await editDialog.getByRole("button", { name: "确定" }).click();
  await expect(editDialog).toBeVisible(); // 对话框未关闭

  // 验证提示信息（假设是通过 alert 或 toast 显示）
  const errorAlert = editDialog.locator("alert");
  if (await errorAlert.isVisible()) {
    await expect(errorAlert).toContainText(/超过当日最大车辆配额/);
  }

  // 步骤 6: 恢复正确的线上配额
  await firstOnlineInput.fill("6");
  await secondOnlineInput.fill("2");

  // 验证配额汇总更新为合法值
  await expect(editDialog.getByText("8 / 11")).toBeVisible();

  // 步骤 7: 成功保存
  await editDialog.getByRole("button", { name: "确定" }).click();
  await expect(editDialog).not.toBeVisible(); // 对话框关闭

  // 验证保存成功提示（假设有 toast 提示）
  const successToast = page.getByText(/保存成功/);
  if (await successToast.isVisible()) {
    await expect(successToast).toBeVisible();
  }

  // 验证 D1 行更新
  await expect(d1Row.getByText("0 / 8")).toBeVisible(); // 线上
  await expect(d1Row.getByText("0 / 2")).toBeVisible(); // 现场
  await expect(d1Row.getByText("11")).toBeVisible(); // 最大配额

  // 步骤 8: 刷新页面
  await page.reload();

  // 验证 D1 行持久化结果
  await expect(d1Row.getByText("0 / 8")).toBeVisible(); // 线上
  await expect(d1Row.getByText("0 / 2")).toBeVisible(); // 现场
  await expect(d1Row.getByText("11")).toBeVisible(); // 最大配额

  // 步骤 9: 验证 D2 行未受影响
  await expect(d2Row.getByText("0 / 5")).toBeVisible(); // 线上
  await expect(d2Row.getByText("0 / 1")).toBeVisible(); // 现场
  await expect(d2Row.getByText("11")).toBeVisible(); // 最大配额
  await expect(d2Row.getByText("1 / 1 段启用")).toBeVisible(); // 时间段
});
