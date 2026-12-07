import { test, expect } from "../../../shared/fixture.mjs";

test("筛选公告列表并验证结果", async ({ openSession }) => {
  const page = await openSession("depot_admin", "/#/config/announcement");

  // 输入关键字「夏粮」
  await page.getByPlaceholder("搜索标题、来源").fill("夏粮");

  // 选择状态「已发布」
  await page.getByText("全部状态").click();
  await page.getByRole("option", { name: "已发布" }).click();

  // 选择类型「收购公告」
  await page.getByText("全部类型").click();
  await page.getByRole("option", { name: "收购公告" }).click();

  // 获取表格行数
  const rows = page.locator(".el-table__body-wrapper tbody tr");
  await expect(rows).toHaveCount(1);

  // 验证唯一结果满足条件：状态=已发布、类型=收购公告、标题包含「夏粮」
  const firstRow = rows.first();
  await expect(firstRow).toContainText("已发布");
  await expect(firstRow).toContainText("收购公告");
  await expect(firstRow).toContainText("夏粮");
});
