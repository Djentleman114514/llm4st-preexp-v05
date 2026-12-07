import { test, expect } from "../../../shared/fixture.mjs";

test("筛选公告列表并验证结果", async ({ openSession }) => {
  const page = await openSession("depot_admin", "/#/config/announcement");

  // 点击状态筛选下拉框并选择“已发布”
  await page.getByText("全部状态").click();
  await page.getByRole("option", { name: "已发布" }).click();

  // 点击类型筛选下拉框并选择“收购公告”
  await page.getByText("全部类型").click();
  await page.getByRole("option", { name: "收购公告" }).click();

  // 在搜索框中输入关键字“夏粮”
  await page.getByPlaceholder("搜索标题、来源").fill("夏粮");

  // 验证表格中仅显示一条符合条件的公告
  const rows = page.locator(".el-table__body-wrapper tbody tr");
  await expect(rows).toHaveCount(1);

  // 验证该条公告的状态为“已发布”
  const statusCell = page.locator(".el-table__body-wrapper tbody tr td:nth-child(5) .cell");
  await expect(statusCell).toHaveText("已发布");

  // 验证该条公告的类型为“收购公告”
  const typeCell = page.locator(".el-table__body-wrapper tbody tr td:nth-child(2) .cell");
  await expect(typeCell).toHaveText("收购公告");

  // 验证该条公告的标题包含“夏粮”
  const titleCell = page.locator(".el-table__body-wrapper tbody tr td:nth-child(1) .cell");
  await expect(titleCell).toContainText("夏粮");
});
