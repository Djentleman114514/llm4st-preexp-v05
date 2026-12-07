import { test, expect } from "../../../shared/fixture.mjs";

test("公告管理页按条件筛选并验证结果", async ({ openSession }) => {
  const page = await openSession("depot_admin", "/#/config/announcement");

  // 等待页面加载完成
  await page.waitForSelector(".el-table__body");

  // 选择状态「已发布」
  await page.getByText("全部状态").click();
  await page.getByRole("listbox").getByText("已发布").click();

  // 选择类型「收购公告」
  await page.getByText("全部类型").click();
  await page.getByRole("listbox").getByText("收购公告").click();

  // 输入关键字「夏粮」
  await page.getByPlaceholder("搜索标题、来源").fill("夏粮");

  // 等待筛选结果更新
  await page.waitForTimeout(500);

  // 验证表格行数为 1（仅目标公告）
  const rows = await page.$$(".el-table__body-wrapper tbody tr");
  expect(rows.length).toBe(1);

  // 验证唯一一行的数据符合预期：状态=已发布、类型=收购公告、标题包含「夏粮」
  const firstRow = rows[0];
  const statusCell = await firstRow.$(".el-table_1_column_5 .cell");
  const typeCell = await firstRow.$(".el-table_1_column_2 .cell");
  const titleCell = await firstRow.$(".el-table_1_column_1 .el-link__inner");

  expect(await statusCell.textContent()).toContain("已发布");
  expect(await typeCell.textContent()).toContain("收购公告");
  expect(await titleCell.textContent()).toContain("夏粮");

  // 验证没有其他干扰公告被显示
  const allTitles = await page.$$eval(".el-table__body-wrapper tbody tr .el-table_1_column_1 .el-link__inner", els =>
    els.map(el => el.textContent)
  );
  const expectedTitle = "V05夏粮小麦集中收购公告";
  expect(allTitles).toContain(expectedTitle);

  // 验证其余干扰公告未出现在结果中
  const unexpectedTitles = [
    "V05夏粮小麦收购草稿通知",
    "V05夏粮托市收购政策信息",
    "V05秋粮玉米集中收购公告"
  ];
  for (const title of unexpectedTitles) {
    expect(allTitles).not.toContain(title);
  }
});
