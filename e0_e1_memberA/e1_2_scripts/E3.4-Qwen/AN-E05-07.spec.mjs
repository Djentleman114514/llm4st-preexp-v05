import { test, expect } from "../../../shared/fixture.mjs";

test("库点管理员编辑放号计划并验证配额校验与保存", async ({ openSession }) => {
  const page = await openSession("depot_admin", "/#/booking/quota");

  // 步骤 1: 登录并进入页面
  await expect(page.getByText("东昌府区运河粮库")).toBeVisible();
  await expect(page.getByRole("table")).toBeVisible();

  // 步骤 2: 定位 D1 行并读取初始值
  const d1Row = page.getByRole("row").filter({ hasText: "2026-12-08" });
  await expect(d1Row).toBeVisible();

  const d1MaxQuota = await d1Row.getByText("11").textContent();
  const d1Online = await d1Row.getByText("0 / 6").textContent();
  const d1Onsite = await d1Row.getByText("0 / 2").textContent();
  const d1TimeSlots = await d1Row.getByText("2 / 2 段启用").textContent();

  expect(d1MaxQuota).toBe("11");
  expect(d1Online).toBe("0 / 6");
  expect(d1Onsite).toBe("0 / 2");
  expect(d1TimeSlots).toBe("2 / 2 段启用");

  // 记录 D2 初始值用于后续对比
  const d2Row = page.getByRole("row").filter({ hasText: "2026-12-09" });
  const d2InitialMaxQuota = await d2Row.getByText("11").textContent();
  const d2InitialOnline = await d2Row.getByText("0 / 5").textContent();
  const d2InitialOnsite = await d2Row.getByText("0 / 1").textContent();
  const d2InitialTimeSlots = await d2Row.getByText("1 / 1 段启用").textContent();

  // 步骤 3: 点击 D1 的「编辑」按钮
  await d1Row.getByRole("button", { name: "编辑" }).click();

  // 验证弹窗内容
  const dialog = page.getByRole("dialog", { name: "编辑 2026-12-08 的放号" });
  await expect(dialog).toBeVisible();

  await expect(dialog.getByText("东昌府区运河粮库")).toBeVisible();
  await expect(dialog.getByRole("combobox", { name: "放号日期 *" })).toHaveValue("2026-12-08");
  await expect(dialog.getByRole("spinbutton", { name: "当日最大车辆配额" })).toHaveValue("11");

  // 验证配额汇总
  await expect(dialog.getByText("0 / 6")).toBeVisible(); // 线上配额
  await expect(dialog.getByText("0 / 2")).toBeVisible(); // 现场配额
  await expect(dialog.getByText("8 / 11")).toBeVisible(); // 合计

  // 验证时间段
  const timeSlotRows = dialog.locator(".el-table__body").getByRole("row");
  await expect(timeSlotRows).toHaveCount(2);

  const firstSlotOnline = await timeSlotRows.nth(0).getByRole("spinbutton", { name: "线上配额" }).inputValue();
  const secondSlotOnline = await timeSlotRows.nth(1).getByRole("spinbutton", { name: "线上配额" }).inputValue();
  expect(firstSlotOnline).toBe("4");
  expect(secondSlotOnline).toBe("2");

  // 步骤 4: 修改线上配额为 14（超过限制）
  await timeSlotRows.nth(0).getByRole("spinbutton", { name: "线上配额" }).fill("10");
  await timeSlotRows.nth(1).getByRole("spinbutton", { name: "线上配额" }).fill("4");

  // 验证更新后配额汇总
  await expect(dialog.getByText("14 / 11")).toBeVisible(); // 超过限制

  // 步骤 5: 点击「确定」保存，应被拒绝
  await dialog.getByRole("button", { name: "确定" }).click();
  await expect(dialog.getByText("各时间段配额合计不得超过当日最大车辆配额")).toBeVisible();

  // 关闭提示
  await dialog.getByRole("button", { name: "确定" }).click();

  // 步骤 6: 修改为合法值 8
  await timeSlotRows.nth(0).getByRole("spinbutton", { name: "线上配额" }).fill("6");
  await timeSlotRows.nth(1).getByRole("spinbutton", { name: "线上配额" }).fill("2");

  // 验证更新后配额汇总
  await expect(dialog.getByText("8 / 11")).toBeVisible(); // 合法值

  // 步骤 7: 确认保存
  await dialog.getByRole("button", { name: "确定" }).click();

  // 验证保存成功提示
  await expect(page.getByText("保存成功")).toBeVisible();

  // 验证 D1 行更新
  await expect(d1Row.getByText("0 / 8")).toBeVisible(); // 线上配额更新为 8
  await expect(d1Row.getByText("0 / 2")).toBeVisible(); // 现场配额不变
  await expect(d1Row.getByText("11")).toBeVisible(); // 最大配额不变

  // 步骤 8: 刷新页面
  await page.reload();

  // 验证刷新后数据持久化
  const refreshedD1Row = page.getByRole("row").filter({ hasText: "2026-12-08" });
  await expect(refreshedD1Row.getByText("0 / 8")).toBeVisible();
  await expect(refreshedD1Row.getByText("0 / 2")).toBeVisible();
  await expect(refreshedD1Row.getByText("11")).toBeVisible();

  // 步骤 9: 验证 D2 行未受影响
  await expect(d2Row.getByText(d2InitialMaxQuota)).toBeVisible();
  await expect(d2Row.getByText(d2InitialOnline)).toBeVisible();
  await expect(d2Row.getByText(d2InitialOnsite)).toBeVisible();
  await expect(d2Row.getByText(d2InitialTimeSlots)).toBeVisible();
});
