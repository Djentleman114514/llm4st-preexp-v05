import { test, expect } from "../../../shared/fixture.mjs";

test("编辑公告A正文并验证持久化，同时确认公告B未受影响", async ({ openSession }) => {
  const page = await openSession("depot_admin", "/#/config/announcement");

  // 获取公告A和B的初始正文内容
  const announcementATitle = "南仓小麦样品复核安排";
  const announcementBTitle = "北仓粮情巡查安排";

  const announcementAContentBefore = await page.locator('tr:has-text("南仓小麦样品复核安排") >> td:nth-child(3)').textContent();
  const announcementBContentBefore = await page.locator('tr:has-text("北仓粮情巡查安排") >> td:nth-child(3)').textContent();

  // 打开公告A的编辑窗
  await page.getByRole('button', { name: '编辑' }).first().click();

  // 记录公告A的初始正文
  const announcementAContentInitial = await page.getByPlaceholder('请输入公告正文，支持换行').inputValue();

  // 修改公告A的正文为新文本
  const newContent = "这是修改后的公告正文内容";
  await page.getByPlaceholder('请输入公告正文，支持换行').fill(newContent);

  // 保存公告A
  await page.getByRole('button', { name: '保存' }).click();

  // 刷新页面
  await page.reload();

  // 核验公告A的正文已更新为新文本
  const announcementAContentAfter = await page.locator('tr:has-text("南仓小麦样品复核安排") >> td:nth-child(3)').textContent();
  expect(announcementAContentAfter).toBe(newContent);

  // 核验公告B的正文仍为初始值
  const announcementBContentAfter = await page.locator('tr:has-text("北仓粮情巡查安排") >> td:nth-child(3)').textContent();
  expect(announcementBContentAfter).toBe(announcementBContentBefore);
});
