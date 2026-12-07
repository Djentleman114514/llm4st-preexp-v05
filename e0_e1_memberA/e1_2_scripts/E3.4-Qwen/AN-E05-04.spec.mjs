import { test, expect } from "../../../shared/fixture.mjs";

test("验证 D1 放号计划编辑时的配额校验与保存结果", async ({ openSession }) => {
  const page = await openSession("depot_admin", "/#/booking/quota");

  // 步骤 1: 登录并进入每日放号页
  await expect(page.getByText("东昌府区运河粮库")).toBeVisible();
  await expect(page.getByRole("table")).toBeVisible();

  // 步骤 2: 定位 D1 行并读取初始值
  const d1Row = page.getByRole("row").filter({ hasText: "2026-12-08" });
  await expect(d1Row).toBeVisible();
  const d1MaxQuota = await d1Row.getByText("11").innerText();
  const d1Online = await d1Row.getByText("0 / 6").innerText();
  const d1Onsite = await d1Row.getByText("0 / 2").innerText();
  const d1TimeSlots = await d1Row.getByText("2 / 2 段启用").innerText();

  // 记录相邻 D2 初始值
  const d2Row = page.getByRole("row").filter({ hasText: "2026-12-09" });
  await expect(d2Row).toBeVisible();
  const d2InitialMaxQuota = await d2Row.getByText("11").innerText();
  const d2InitialOnline = await d2Row.getByText("0 / 5").innerText();
  const d2InitialOnsite = await d2Row.getByText("0 / 1").innerText();
  const d2InitialTimeSlots = await d2Row.getByText("1 / 1 段启用").innerText();

  // 步骤 3: 点击 D1 的「编辑」按钮
  await d1Row.getByRole("button", { name: "编辑" }).click();
  const editDialog = page.getByRole("dialog", { name: "编辑 2026-12-08 的放号" });
  await expect(editDialog).toBeVisible();

  // 校验对话框内容
  await expect(editDialog.getByText("东昌府区运河粮库")).toBeVisible();
  await expect(editDialog.getByText("2026-12-08")).toBeVisible();
  await expect(editDialog.getByLabel("当日最大车辆配额")).toHaveValue("11");
  await expect(editDialog.getByText("0 / 6")).toBeVisible();
  await expect(editDialog.getByText("0 / 2")).toBeVisible();
  await expect(editDialog.getByText("8 / 11")).toBeVisible();

  // 验证时间段
  const timeSlotRows = editDialog.locator(".el-table__body").getByRole("row");
  await expect(timeSlotRows).toHaveCount(2);

  const firstTimeSlot = timeSlotRows.nth(0);
  const secondTimeSlot = timeSlotRows.nth(1);

  await expect(firstTimeSlot.getByRole("spinbutton", { name: "线上配额" })).toHaveValue("4");
  await expect(firstTimeSlot.getByRole("spinbutton", { name: "现场配额" })).toHaveValue("1");
  await expect(secondTimeSlot.getByRole("spinbutton", { name: "线上配额" })).toHaveValue("2");
  await expect(secondTimeSlot.getByRole("spinbutton", { name: "现场配额" })).toHaveValue("1");

  // 步骤 4: 修改线上配额为合计 14（超过限制）
  await firstTimeSlot.getByRole("spinbutton", { name: "线上配额" }).fill("10");
  await secondTimeSlot.getByRole("spinbutton", { name: "线上配额" }).fill("4");

  // 验证合计超出限制
  await expect(editDialog.getByText("16 / 11")).toBeVisible();

  // 步骤 5: 尝试保存，应被拒绝
  await editDialog.getByRole("button", { name: "确定" }).click();
  await expect(editDialog).toBeVisible(); // 对话框不应关闭
  await expect(page.getByText("各时间段配额合计不得超过当日最大车辆配额")).toBeVisible();

  // 步骤 6: 修改回合法值（合计 8）
  await firstTimeSlot.getByRole("spinbutton", { name: "线上配额" }).fill("6");
  await secondTimeSlot.getByRole("spinbutton", { name: "线上配额" }).fill("2");

  // 验证合计正确
  await expect(editDialog.getByText("8 / 11")).toBeVisible();

  // 步骤 7: 成功保存
  await editDialog.getByRole("button", { name: "确定" }).click();
  await expect(editDialog).not.toBeVisible(); // 对话框应关闭
  await expect(page.getByText("保存成功")).toBeVisible();

  // 验证列表更新
  await expect(d1Row.getByText("0 / 8")).toBeVisible();
  await expect(d1Row.getByText("0 / 2")).toBeVisible();
  await expect(d1Row.getByText("11")).toBeVisible();

  // 步骤 8: 刷新页面
  await page.reload();

  // 验证刷新后值依然正确
  const refreshedD1Row = page.getByRole("row").filter({ hasText: "2026-12-08" });
  await expect(refreshedD1Row.getByText("0 / 8")).toBeVisible();
  await expect(refreshedD1Row.getByText("0 / 2")).toBeVisible();
  await expect(refreshedD1Row.getByText("11")).toBeVisible();

  // 步骤 9: 验证 D2 未受影响
  const refreshedD2Row = page.getByRole("row").filter({ hasText: "2026-12-09" });
  await expect(refreshedD2Row.getByText(d2InitialMaxQuota)).toBeVisible();
  await expect(refreshedD2Row.getByText(d2InitialOnline)).toBeVisible();
  await expect(refreshedD2Row.getByText(d2InitialOnsite)).toBeVisible();
  await expect(refreshedD2Row.getByText(d2InitialTimeSlots)).toBeVisible();
});
