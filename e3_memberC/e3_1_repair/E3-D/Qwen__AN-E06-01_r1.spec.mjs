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
  const rows = await page.locator(".el-table__body tbody tr").all();
  expect(rows).toHaveLength(1);

  // 验证唯一一行的标题包含「夏粮」
  const titleCell = await page.locator(".el-table__body tbody tr td:nth-child(1)").first();
  await expect(titleCell).toContainText("夏粮");

  // 验证该行类型为「收购公告」
  const typeCell = await page.locator(".el-table__body tbody tr td:nth-child(2)").first();
  await expect(typeCell).toContainText("收购公告");

  // 验证该行状态为「已发布」
  const statusCell = await page.locator(".el-table__body tbody tr td:nth-child(5)").first();
  await expect(statusCell).toContainText("已发布");

  // 验证所有干扰公告都被排除
  const allTitles = await page.locator(".el-table__body tbody tr td:nth-child(1) .el-link__inner").allTextContents();
  
  // 明确列出干扰公告标题
  const interferenceTitles = [
    "V05夏粮小麦收购草稿通知",
    "V05夏粮托市收购政策信息",
    "V05秋粮玉米集中收购公告"
  ];

  // 断言所有干扰公告标题不在结果中
  for (const title of interferenceTitles) {
    expect(allTitles).not.toContain(title);
  }

  // 断言目标公告标题在结果中
  expect(allTitles).toContain("V05夏粮小麦集中收购公告");
});
