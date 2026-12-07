import { test, expect } from "../../../shared/fixture.mjs";

test("编辑公告A正文并验证持久化，B公告正文不变", async ({ openSession }) => {
  const page = await openSession("depot_admin", "/#/config/announcement");

  // 获取公告 A 和 B 的初始正文内容
  const announcementATitle = "南仓小麦样品复核安排";
  const announcementBTitle = "北仓粮情巡查安排";

  const rowA = page.getByRole("row").filter({ hasText: announcementATitle });
  const rowB = page.getByRole("row").filter({ hasText: announcementBTitle });

  const editButtonA = rowA.getByRole("button", { name: "编辑" });
  const editButtonB = rowB.getByRole("button", { name: "编辑" });

  // 打开公告 A 的编辑弹窗并记录初始正文
  await editButtonA.click();
  const contentInputA = page.getByLabel("公告内容").first();
  const initialContentA = await contentInputA.inputValue();

  // 关闭弹窗
  await page.getByRole("button", { name: "取消" }).click();

  // 再次打开公告 B 的编辑弹窗并记录初始正文
  await editButtonB.click();
  const contentInputB = page.getByLabel("公告内容").first();
  const initialContentB = await contentInputB.inputValue();

  // 关闭弹窗
  await page.getByRole("button", { name: "取消" }).click();

  // 重新打开公告 A 的编辑弹窗，修改正文并保存
  await editButtonA.click();
  const newContentA = "这是修改后的公告A正文内容";
  await contentInputA.fill(newContentA);
  await page.getByRole("button", { name: "保存" }).click();

  // 等待保存完成
  await page.waitForLoadState("networkidle");

  // 刷新页面
  await page.reload();

  // 再次打开公告 A 的编辑弹窗，验证正文已更新
  await editButtonA.click();
  const updatedContentA = await contentInputA.inputValue();
  expect(updatedContentA).toBe(newContentA);

  // 关闭弹窗
  await page.getByRole("button", { name: "取消" }).click();

  // 再次打开公告 B 的编辑弹窗，验证正文未改变
  await editButtonB.click();
  const updatedContentB = await contentInputB.inputValue();
  expect(updatedContentB).toBe(initialContentB);

  // 关闭弹窗
  await page.getByRole("button", { name: "取消" }).click();
});
