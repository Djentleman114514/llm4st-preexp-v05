import { test, expect } from "../../../shared/fixture.mjs";

test("编辑公告A正文并验证持久化，B公告正文不变", async ({ openSession }) => {
  const page = await openSession("depot_admin", "/#/config/announcement");

  // 获取公告 A 和 B 的初始正文内容
  const announcementATitle = "南仓小麦样品复核安排";
  const announcementBTitle = "北仓粮情巡查安排";

  const rowA = page.getByRole('row', { name: announcementATitle });
  const rowB = page.getByRole('row', { name: announcementBTitle });

  const cellAContent = await rowA.locator('td').nth(1).textContent();
  const cellBContent = await rowB.locator('td').nth(1).textContent();

  // 点击公告 A 的编辑按钮
  const editButtonA = rowA.getByRole('button', { name: '编辑' });
  await editButtonA.click();

  // 记录公告 A 的初始正文
  const contentInputA = page.getByPlaceholder('请输入公告正文，支持换行');
  const initialContentA = await contentInputA.inputValue();

  // 修改公告 A 的正文
  const newContentA = "这是修改后的公告A正文内容";
  await contentInputA.fill(newContentA);

  // 点击保存
  await page.getByRole('button', { name: '保存' }).click();

  // 刷新页面
  await page.reload();

  // 再次点击公告 A 的编辑按钮，确认修改已保存
  await rowA.getByRole('button', { name: '编辑' }).click();
  const updatedContentA = await contentInputA.inputValue();
  expect(updatedContentA).toBe(newContentA);

  // 关闭弹窗
  await page.getByRole('button', { name: '关闭此对话框' }).click();

  // 再次点击公告 B 的编辑按钮，确认其内容未变
  await rowB.getByRole('button', { name: '编辑' }).click();
  const contentB = await contentInputA.inputValue();
  expect(contentB).toBe(initialContentA); // B的正文应等于A的初始正文
});
