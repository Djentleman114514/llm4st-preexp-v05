import { test, expect } from "../../../shared/fixture.mjs";

test("编辑公告A正文并验证持久化，同时确认公告B未受影响", async ({ openSession }) => {
  const page = await openSession("depot_admin", "/#/config/announcement");

  // 获取公告A和B的初始正文内容
  const announcementATitle = "南仓小麦样品复核安排";
  const announcementBTitle = "北仓粮情巡查安排";

  const announcementAContentBefore = await page.locator('tr:has-text("南仓小麦样品复核安排") >> td:nth-child(3)').textContent();
  const announcementBContentBefore = await page.locator('tr:has-text("北仓粮情巡查安排") >> td:nth-child(3)').textContent();

  // 打开公告A的编辑弹窗
  await page.getByRole('button', { name: '编辑' }).first().click();

  // 记录公告A编辑前的正文内容
  const originalContentA = await page.getByPlaceholder('请输入公告正文，支持换行').inputValue();

  // 修改公告A的正文为新文本
  const newContentA = "这是修改后的公告A正文内容";
  await page.getByPlaceholder('请输入公告正文，支持换行').fill(newContentA);

  // 保存公告A
  await page.getByRole('button', { name: '保存' }).click();

  // 刷新页面
  await page.reload();

  // 再次获取公告A和B的正文内容
  const announcementAContentAfter = await page.locator('tr:has-text("南仓小麦样品复核安排") >> td:nth-child(3)').textContent();
  const announcementBContentAfter = await page.locator('tr:has-text("北仓粮情巡查安排") >> td:nth-child(3)').textContent();

  // 核验公告A的正文已更新为新文本
  expect(announcementAContentAfter).toBe(newContentA);

  // 核验公告B的正文仍为初始值
  expect(announcementBContentAfter).toBe(announcementBContentBefore);
});
