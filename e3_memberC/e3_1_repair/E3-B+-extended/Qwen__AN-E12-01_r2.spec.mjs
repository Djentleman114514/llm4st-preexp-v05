import { test, expect } from "../../../shared/fixture.mjs";

test("编辑公告A正文并验证持久化，同时确认公告B未受影响", async ({ openSession }) => {
  const page = await openSession("depot_admin", "/#/config/announcement");

  // 获取公告A和B的初始正文内容
  const announcementATitle = "南仓小麦样品复核安排";
  const announcementBTitle = "北仓粮情巡查安排";

  // 定位到表格行并提取公告内容
  const rows = page.locator("table tr");
  let announcementAContentBefore = "";
  let announcementBContentBefore = "";

  // 遍历所有行查找对应的公告
  for (let i = 0; i < (await rows.count()); i++) {
    const row = rows.nth(i);
    const titleCell = row.locator("td").first();
    const titleText = await titleCell.textContent();

    if (titleText === announcementATitle) {
      // 获取公告A的正文内容（通过公告内容列）
      const contentCell = row.locator("td").nth(1); // 假设内容在第二列
      const contentText = await contentCell.textContent();
      announcementAContentBefore = contentText.trim();
    } else if (titleText === announcementBTitle) {
      // 获取公告B的正文内容
      const contentCell = row.locator("td").nth(1); // 假设内容在第二列
      const contentText = await contentCell.textContent();
      announcementBContentBefore = contentText.trim();
    }
  }

  // 打开公告A的编辑弹窗
  await page.getByText(announcementATitle).click();
  await page.getByRole("button", { name: "编辑" }).click();

  // 记录编辑弹窗中的初始内容
  const initialContentA = await page.getByPlaceholder("请输入公告正文，支持换行").inputValue();

  // 修改公告A的正文为新文本
  const newContentA = "这是修改后的公告A正文内容";
  await page.getByPlaceholder("请输入公告正文，支持换行").fill(newContentA);

  // 保存公告A
  await page.getByRole("button", { name: "保存" }).click();

  // 刷新页面
  await page.reload();

  // 再次打开公告A的编辑弹窗，确认内容已更新
  await page.getByText(announcementATitle).click();
  await page.getByRole("button", { name: "编辑" }).click();

  const updatedContentA = await page.getByPlaceholder("请输入公告正文，支持换行").inputValue();
  expect(updatedContentA).toBe(newContentA);

  // 关闭弹窗
  await page.getByRole("button", { name: "关闭此对话框" }).click();

  // 打开公告B的编辑弹窗，确认其内容未变
  await page.getByText(announcementBTitle).click();
  await page.getByRole("button", { name: "编辑" }).click();

  const contentBAfterEdit = await page.getByPlaceholder("请输入公告正文，支持换行").inputValue();
  expect(contentBAfterEdit).toBe(announcementBContentBefore);

  // 关闭弹窗
  await page.getByRole("button", { name: "关闭此对话框" }).click();
});
