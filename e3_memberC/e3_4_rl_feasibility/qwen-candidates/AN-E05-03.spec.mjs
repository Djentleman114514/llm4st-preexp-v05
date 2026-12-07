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

  // 修改线上配额为 14（超过当日最大配额 11）
  const maxQuotaInput = page.getByLabel("当日最大车辆配额");
  await maxQuotaInput.fill("14");

  // 点击「确定」保存
  const saveButton = page.getByRole("button", { name: "确定" });
  await saveButton.click();

  // 验证被拒绝并给出提示（假设提示信息包含“超出”或类似关键词）
  await expect(page.getByText(/超出|超过/i)).toBeVisible();

  // 重新设置线上配额为合法值 8
  await maxQuotaInput.fill("8");

  // 再次点击「确定」保存
  await saveButton.click();

  // 等待弹窗关闭
  await expect(page.getByRole("heading", { name: "编辑 2026-12-08 的放号" })).not.toBeVisible();

  // 刷新页面
  await page.reload();

  // 验证 D1 的线上配额为 8，现场配额仍为 2
  const d1UpdatedRow = page.getByRole("row").filter({ hasText: "2026-12-08" });
  await expect(d1UpdatedRow).toContainText("0 / 8");
  await expect(d1UpdatedRow).toContainText("0 / 2");

  // 验证相邻日期 D2 的配额保持初始值不变
  const d2Row = page.getByRole("row").filter({ hasText: "2026-12-09" });
  await expect(d2Row).toContainText("0 / 5");
  await expect(d2Row).toContainText("0 / 1");
});
