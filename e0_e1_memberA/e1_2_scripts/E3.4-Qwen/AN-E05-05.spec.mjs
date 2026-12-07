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

  // 记录相邻日期 D2 的初始值
  const d2Row = page.getByRole("row").filter({ hasText: "2026-12-09" });
  const d2MaxQuota = await d2Row.getByText("11").textContent();
  const d2Online = await d2Row.getByText("0 / 5").textContent();
  const d2Onsite = await d2Row.getByText("0 / 1").textContent();
  const d2TimeSlots = await d2Row.getByText("1 / 1 段启用").textContent();

  // 步骤 3: 点击 D1 的「编辑」按钮
  await d1Row.getByRole("button", { name: "编辑" }).click();

  // 验证弹窗内容
  const dialog = page.getByRole("dialog", { name: "编辑 2026-12-08 的放号" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText("东昌府区运河粮库")).toBeVisible();
  await expect(dialog.getByText("2026-12-08")).toBeVisible();
  await expect(dialog.getByLabel("当日最大车辆配额")).toHaveValue("11");
  await expect(dialog.getByText("0 / 6")).toBeVisible(); // 线上
  await expect(dialog.getByText("0 / 2")).toBeVisible(); // 现场
  await expect(dialog.getByText("8 / 11")).toBeVisible(); // 合计

  // 检查时间段配置
  const timeSlotRows = dialog.locator(".el-table__body").getByRole("row");
  await expect(timeSlotRows).toHaveCount(2);
  await expect(timeSlotRows.nth(0)).toContainText("上午");
  await expect(timeSlotRows.nth(0)).toContainText("08:00 至 10:00");
  await expect(timeSlotRows.nth(0)).toContainText("4");
  await expect(timeSlotRows.nth(0)).toContainText("1");
  await expect(timeSlotRows.nth(1)).toContainText("下午");
  await expect(timeSlotRows.nth(1)).toContainText("14:00 至 16:00");
  await expect(timeSlotRows.nth(1)).toContainText("2");
  await expect(timeSlotRows.nth(1)).toContainText("1");

  // 步骤 4: 修改线上配额为合计 14（超出限制）
  await timeSlotRows.nth(0).getByRole("spinbutton", { name: "线上配额" }).fill("10");
  await timeSlotRows.nth(1).getByRole("spinbutton", { name: "线上配额" }).fill("4");

  // 步骤 5: 尝试保存并验证被拒绝
  await dialog.getByRole("button", { name: "确定" }).click();
  await expect(dialog.getByText("各时间段配额合计不得超过当日最大车辆配额")).toBeVisible();

  // 步骤 6: 修改为合法值（合计 8）
  await timeSlotRows.nth(0).getByRole("spinbutton", { name: "线上配额" }).fill("6");
  await timeSlotRows.nth(1).getByRole("spinbutton", { name: "线上配额" }).fill("2");

  // 步骤 7: 成功保存
  await dialog.getByRole("button", { name: "确定" }).click();
  await expect(dialog).not.toBeVisible();
  await expect(page.getByText("保存成功")).toBeVisible();

  // 步骤 8: 刷新页面验证持久化
  await page.reload();
  const refreshedD1Row = page.getByRole("row").filter({ hasText: "2026-12-08" });
  await expect(refreshedD1Row).toBeVisible();
  await expect(refreshedD1Row.getByText("0 / 8")).toBeVisible(); // 线上已用/配额
  await expect(refreshedD1Row.getByText("0 / 2")).toBeVisible(); // 现场已用/配额
  await expect(refreshedD1Row.getByText("11")).toBeVisible(); // 当日最大配额

  // 步骤 9: 验证 D2 未受影响
  const refreshedD2Row = page.getByRole("row").filter({ hasText: "2026-12-09" });
  await expect(refreshedD2Row.getByText("11")).toBeVisible(); // 当日最大配额
  await expect(refreshedD2Row.getByText("0 / 5")).toBeVisible(); // 线上
  await expect(refreshedD2Row.getByText("0 / 1")).toBeVisible(); // 现场
  await expect(refreshedD2Row.getByText("1 / 1 段启用")).toBeVisible(); // 时间段
});
