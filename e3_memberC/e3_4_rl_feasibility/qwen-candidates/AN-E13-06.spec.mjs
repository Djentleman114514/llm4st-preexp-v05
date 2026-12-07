import { test, expect } from "../../../shared/fixture.mjs";

test("处理风险事件并验证预约限制", async ({ openSession }) => {
  const page = await openSession("depot_admin", "/#/booking/control");

  // 点击「冻结」按钮处理 E1（沈立新）
  await page.getByRole("button", { name: "冻结" }).nth(0).click();
  await page.getByPlaceholder("填写处置说明").fill("测试冻结");
  await page.getByRole("button", { name: "仍然冻结" }).click();

  // 点击「确认」按钮处理 E2（周景川）
  await page.getByRole("button", { name: "确认" }).nth(1).click();
  await page.getByPlaceholder("填写处置说明").fill("测试确认");
  await page.getByRole("button", { name: "确认" }).click();

  // 刷新页面
  await page.reload();

  // 切换到「全部」状态筛选
  await page.getByRole("radio", { name: "全部" }).click();

  // 验证 E1 状态为「已冻结」
  await expect(page.getByText("已冻结")).toBeVisible();

  // 验证 E2 状态为「已确认」
  await expect(page.getByText("已确认")).toBeVisible();

  // 切换到「预约限制」页签
  await page.getByRole("tab", { name: "预约限制" }).click();

  // 验证 P1（沈立新）在生效中限制列表中
  await expect(page.getByText("沈立新")).toBeVisible();

  // 验证 P2（周景川）不在预约限制列表中
  await expect(page.getByText("周景川")).not.toBeVisible();
});
