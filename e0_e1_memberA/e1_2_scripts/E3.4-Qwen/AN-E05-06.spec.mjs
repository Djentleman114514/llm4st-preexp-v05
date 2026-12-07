import { test, expect } from "../../../shared/fixture.mjs";

test("库点管理员编辑放号计划并验证配额校验与保存", async ({ openSession }) => {
  const page = await openSession("depot_admin", "/#/booking/quota");

  // 步骤 1: 登录并进入页面
  await expect(page.getByText("东昌府区运河粮库")).toBeVisible();

  // 步骤 2: 定位 D1 和 D2 行并读取初始值
  const d1Row = page.getByRole("row").filter({ hasText: "2026-12-08" });
  const d2Row = page.getByRole("row").filter({ hasText: "2026-12-09" });

  await expect(d1Row).toBeVisible();
  await expect(d1Row.getByText("11")).toBeVisible(); // 当日最大配额
  await expect(d1Row.getByText("0 / 6")).toBeVisible(); // 线上已用/配额
  await expect(d1Row.getByText("0 / 2")).toBeVisible(); // 现场已用/配额
  await expect(d1Row.getByText("2 / 2 段启用")).toBeVisible(); // 时间段

  // 记录 D2 初始值用于对比
  const d2InitialMaxQuota = await d2Row.getByText("11").textContent();
  const d2InitialOnline = await d2Row.getByText("0 / 5").textContent();
  const d2InitialOnsite = await d2Row.getByText("0 / 1").textContent();
  const d2InitialSegments = await d2Row.getByText("1 / 1 段启用").textContent();

  // 步骤 3: 点击 D1 的「编辑」按钮
  await d1Row.getByRole("button", { name: "编辑" }).click();

  const editDialog = page.getByRole("dialog", { name: "编辑 2026-12-08 的放号" });
  await expect(editDialog).toBeVisible();

  await expect(editDialog.getByText("东昌府区运河粮库")).toBeVisible(); // 收储点
  await expect(editDialog.getByRole("combobox", { name: "放号日期 *" })).toHaveValue("2026-12-08");
  await expect(editDialog.getByRole("spinbutton", { name: "当日最大车辆配额" })).toHaveValue("11");

  // 验证配额汇总
  await expect(editDialog.getByText("0 / 6")).toBeVisible(); // 线上
  await expect(editDialog.getByText("0 / 2")).toBeVisible(); // 现场
  await expect(editDialog.getByText("8 / 11")).toBeVisible(); // 合计

  // 验证时间段表
  const timeSegmentRows = editDialog.locator(".el-table__body").getByRole("row");
  await expect(timeSegmentRows).toHaveCount(2);

  const firstSegmentOnlineInput = timeSegmentRows.nth(0).getByRole("spinbutton", { name: "线上配额" });
  const secondSegmentOnlineInput = timeSegmentRows.nth(1).getByRole("spinbutton", { name: "线上配额" });

  await expect(firstSegmentOnlineInput).toHaveValue("4");
  await expect(secondSegmentOnlineInput).toHaveValue("2");

  // 步骤 4: 修改线上配额为 14（超出限制）
  await firstSegmentOnlineInput.fill("10");
  await secondSegmentOnlineInput.fill("4");

  // 验证汇总更新
  await expect(editDialog.getByText("14 / 11")).toBeVisible();

  // 步骤 5: 尝试保存，应被拒绝
  const saveButton = editDialog.getByRole("button", { name: "确定" });
  await saveButton.click();

  // 验证保存失败，对话框未关闭
  await expect(editDialog).toBeVisible();

  // 步骤 6: 修改回合法值
  await firstSegmentOnlineInput.fill("6");
  await secondSegmentOnlineInput.fill("2");

  // 验证汇总更新为合法值
  await expect(editDialog.getByText("8 / 11")).toBeVisible();

  // 步骤 7: 成功保存
  await saveButton.click();

  // 验证对话框关闭
  await expect(editDialog).not.toBeVisible();

  // 验证列表中 D1 更新
  await expect(d1Row.getByText("0 / 8")).toBeVisible(); // 线上
  await expect(d1Row.getByText("0 / 2")).toBeVisible(); // 现场
  await expect(d1Row.getByText("11")).toBeVisible(); // 当日最大配额

  // 步骤 8: 刷新页面
  await page.reload();

  // 验证 D1 数据持久化
  await expect(d1Row.getByText("0 / 8")).toBeVisible();
  await expect(d1Row.getByText("0 / 2")).toBeVisible();
  await expect(d1Row.getByText("11")).toBeVisible();

  // 步骤 9: 验证 D2 未受影响
  await expect(d2Row.getByText(d2InitialMaxQuota)).toBeVisible();
  await expect(d2Row.getByText(d2InitialOnline)).toBeVisible();
  await expect(d2Row.getByText(d2InitialOnsite)).toBeVisible();
  await expect(d2Row.getByText(d2InitialSegments)).toBeVisible();
});
