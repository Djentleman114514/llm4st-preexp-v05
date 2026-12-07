import { test, expect } from "../../../shared/fixture.mjs";

test("编辑公告A正文并验证持久化，B公告正文不变", async ({ openSession }) => {
  const page = await openSession("depot_admin", "/#/config/announcement");

  // 获取公告 A 和 B 的初始正文内容
  const announcementATitle = "南仓小麦样品复核安排";
  const announcementBTitle = "北仓粮情巡查安排";

  const announcementAContentCell = page.locator("tr").filter({ hasText: announcementATitle }).locator("td").nth(1);
  const announcementBContentCell = page.locator("tr").filter({ hasText: announcementBTitle }).locator("td").nth(1);

  const initialContentA = await announcementAContentCell.textContent();
  const initialContentB = await announcementBContentCell.textContent();

  // 点击公告 A 的编辑按钮
  const editButtonA = page.getByRole("button", { name: "编辑" }).and(page.locator("tr").filter({ hasText: announcementATitle }));
  await editButtonA.click();

  // 记录编辑弹窗中公告 A 的初始正文
  const contentTextareaA = page.getByPlaceholder("请输入公告正文，支持换行");
  const originalContentA = await contentTextareaA.inputValue();

  // 修改公告 A 的正文为新文本
  const newContentA = "这是修改后的公告A正文内容";
  await contentTextareaA.fill(newContentA);

  // 点击保存按钮
  await page.getByRole("button", { name: "保存" }).click();

  // 刷新页面
  await page.reload();

  // 再次点击公告 A 的编辑按钮以获取更新后的正文
  const editButtonAAfterRefresh = page.getByRole("button", { name: "编辑" }).and(page.locator("tr").filter({ hasText: announcementATitle }));
  await editButtonAAfterRefresh.click();

  // 核验公告 A 的正文已更新为新文本
  const updatedContentA = await contentTextareaA.inputValue();
  expect(updatedContentA).toBe(newContentA);

  // 关闭弹窗
  await page.getByRole("button", { name: "关闭此对话框" }).click();

  // 再次点击公告 B 的编辑按钮以获取其正文
  const editButtonB = page.getByRole("button", { name: "编辑" }).and(page.locator("tr").filter({ hasText: announcementBTitle }));
  await editButtonB.click();

  // 核验公告 B 的正文未改变，与初始值一致
  const contentTextareaB = page.getByPlaceholder("请输入公告正文，支持换行");
  const updatedContentB = await contentTextareaB.inputValue();
  expect(updatedContentB).toBe(initialContentB);

  // 关闭弹窗
  await page.getByRole("button", { name: "关闭此对话框" }).click();
});
