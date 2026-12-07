import { test, expect } from "../../../shared/fixture.mjs";

test("编辑公告A并验证其正文持久化更新，B保持不变", async ({ openSession }) => {
  const page = await openSession("depot_admin", "/#/config/announcement");

  // 获取公告A和B的初始正文内容
  const announcementATitle = "南仓小麦样品复核安排";
  const announcementBTitle = "北仓粮情巡查安排";

  const announcementAContentBefore = "本周三上午复核南仓小麦留样，复核记录提交质检室。";
  const announcementBContentBefore = "本周三上午对北仓粮情进行巡查，确保仓储安全。";

  // 打开公告A的编辑窗，记录初始正文
  const announcementARow = page.getByRole('row', { name: announcementATitle });
  await announcementARow.getByRole('button', { name: '编辑' }).click();

  const contentInputA = page.getByLabel('公告内容').first();
  const initialContentA = await contentInputA.inputValue();
  await expect(initialContentA).toBe(announcementAContentBefore);

  // 关闭编辑窗
  await page.getByRole('button', { name: '取消' }).click();

  // 打开公告B的编辑窗，记录初始正文
  const announcementBRow = page.getByRole('row', { name: announcementBTitle });
  await announcementBRow.getByRole('button', { name: '编辑' }).click();

  const contentInputB = page.getByLabel('公告内容').first();
  const initialContentB = await contentInputB.inputValue();
  await expect(initialContentB).toBe(announcementBContentBefore);

  // 关闭编辑窗
  await page.getByRole('button', { name: '取消' }).click();

  // 编辑公告A的正文为新文本并保存
  await announcementARow.getByRole('button', { name: '编辑' }).click();
  await contentInputA.fill("这是更新后的公告A正文内容");
  await page.getByRole('button', { name: '保存' }).click();

  // 刷新页面
  await page.reload();

  // 再次打开公告A的编辑窗，验证正文已更新
  await announcementARow.getByRole('button', { name: '编辑' }).click();
  const updatedContentA = await contentInputA.inputValue();
  await expect(updatedContentA).toBe("这是更新后的公告A正文内容");

  // 关闭编辑窗
  await page.getByRole('button', { name: '取消' }).click();

  // 再次打开公告B的编辑窗，验证正文未变
  await announcementBRow.getByRole('button', { name: '编辑' }).click();
  const unchangedContentB = await contentInputB.inputValue();
  await expect(unchangedContentB).toBe(announcementBContentBefore);

  // 关闭编辑窗
  await page.getByRole('button', { name: '取消' }).click();
});
