import { test, expect } from "../../../shared/fixture.mjs";

test("设置放号并验证配额", async ({ openSession }) => {
  const page = await openSession("depot_admin", "/#/booking/quota");

  // 计算 D2 和 D3 的日期
  const today = new Date();
  const d2 = new Date(today);
  d2.setDate(today.getDate() + 3); // D2 为今天 +3 天
  const d3 = new Date(today);
  d3.setDate(today.getDate() + 4); // D3 为今天 +4 天

  const formatDate = (date) => {
    return date.toISOString().split("T")[0];
  };

  const d2Str = formatDate(d2);
  const d3Str = formatDate(d3);

  // 记录 D2 的初始值
  const d2Row = page.locator(`text=${d2Str}`).locator("xpath=..");
  const d2OnlineInitial = await d2Row.locator("text=0 / 5").textContent();
  const d2OfflineInitial = await d2Row.locator("text=0 / 1").textContent();

  // 点击「设置放号」按钮
  await page.getByRole("button", { name: "设置放号" }).click();

  // 选择 D3 作为放号日期
  await page.getByRole("combobox", { name: "放号日期 *" }).click();
  await page.getByRole("option", { name: d3Str }).click();

  // 填写当日最大车辆配额为 11
  await page.getByRole("spinbutton", { name: "当日最大车辆配额" }).fill("11");

  // 添加上午时间段：08:00-10:00，线上 5，现场 2
  await page.getByRole("button", { name: "加上午段" }).click();
  await page.getByRole("combobox", { name: "开始时间" }).nth(0).selectOption("08:00");
  await page.getByRole("combobox", { name: "结束时间" }).nth(0).selectOption("10:00");
  await page.getByRole("spinbutton", { name: "线上配额" }).nth(0).fill("5");
  await page.getByRole("spinbutton", { name: "现场配额" }).nth(0).fill("2");

  // 添加下午时间段：14:00-16:00，线上 3，现场 1
  await page.getByRole("button", { name: "加下午段" }).click();
  await page.getByRole("combobox", { name: "开始时间" }).nth(1).selectOption("14:00");
  await page.getByRole("combobox", { name: "结束时间" }).nth(1).selectOption("16:00");
  await page.getByRole("spinbutton", { name: "线上配额" }).nth(1).fill("3");
  await page.getByRole("spinbutton", { name: "现场配额" }).nth(1).fill("1");

  // 点击「确定」保存
  await page.getByRole("button", { name: "确定" }).click();

  // 刷新页面
  await page.reload();

  // 验证 D3 的线上配额等于 8（5+3）
  const d3Row = page.locator(`text=${d3Str}`).locator("xpath=..");
  await expect(d3Row.locator("text=8 / 11")).toBeVisible();

  // 验证 D3 的现场配额等于 3（2+1）
  await expect(d3Row.locator("text=3 / 11")).toBeVisible();

  // 验证时间段显示 2 / 2 段启用
  await expect(d3Row.locator("text=2 / 2 段启用")).toBeVisible();

  // 验证当日最大配额为 11
  await expect(d3Row.locator("text=11")).toBeVisible();

  // 验证 D2 的线上/现场配额保持初始值不变
  await expect(d2Row.locator(`text=${d2OnlineInitial}`)).toBeVisible();
  await expect(d2Row.locator(`text=${d2OfflineInitial}`)).toBeVisible();
});
