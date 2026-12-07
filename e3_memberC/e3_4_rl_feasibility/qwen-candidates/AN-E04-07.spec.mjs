import { test, expect } from "../../../shared/fixture.mjs";

test("设置放号计划并验证配额", async ({ openSession }) => {
  const page = await openSession("depot_admin", "/#/booking/quota");

  // 获取合成种子日期：D1 = 今天+2天，D2 = 今天+3天，D3 = 今天+4天
  const today = new Date();
  const d2Date = new Date(today);
  d2Date.setDate(today.getDate() + 3);
  const d2DateString = d2Date.toISOString().split("T")[0];

  const d3Date = new Date(today);
  d3Date.setDate(today.getDate() + 4);
  const d3DateString = d3Date.toISOString().split("T")[0];

  // 记录 D2 的初始配额
  const d2Row = page.locator(`text=${d2DateString}`).locator("xpath=..");
  const d2OnlineInitial = await d2Row.locator("text=线上号 已用/配额").innerText();
  const d2OfflineInitial = await d2Row.locator("text=现场号 已用/配额").innerText();

  // 点击「设置放号」按钮
  await page.getByRole("button", { name: "设置放号" }).click();

  // 选择 D3 作为放号日期
  await page.getByRole("combobox", { name: "放号日期 *" }).click();
  await page.getByRole("option", { name: d3DateString }).click();

  // 填写当日最大车辆配额为 11
  await page.getByRole("spinbutton", { name: "当日最大车辆配额" }).fill("11");

  // 添加上午时间段：08:00-10:00，线上 5，现场 2
  await page.getByRole("button", { name: "加上午段" }).click();
  await page.getByRole("combobox", { name: "开始时间" }).first().selectOption("08:00");
  await page.getByRole("combobox", { name: "结束时间" }).first().selectOption("10:00");
  await page.getByRole("spinbutton", { name: "线上配额" }).first().fill("5");
  await page.getByRole("spinbutton", { name: "现场配额" }).first().fill("2");

  // 添加下午时间段：14:00-16:00，线上 3，现场 1
  await page.getByRole("button", { name: "加下午段" }).click();
  await page.getByRole("combobox", { name: "开始时间" }).nth(1).selectOption("14:00");
  await page.getByRole("combobox", { name: "结束时间" }).nth(1).selectOption("16:00");
  await page.getByRole("spinbutton", { name: "线上配额" }).nth(1).fill("3");
  await page.getByRole("spinbutton", { name: "现场配额" }).nth(1).fill("1");

  // 点击确定保存
  await page.getByRole("button", { name: "确定" }).click();

  // 刷新页面
  await page.reload();

  // 验证 D3 的配额信息
  const d3Row = page.locator(`text=${d3DateString}`).locator("xpath=..");
  
  // 验证当日最大配额为 11
  const d3MaxQuota = await d3Row.locator("text=当日最大配额").innerText();
  expect(d3MaxQuota).toContain("11");

  // 验证线上配额等于两段之和（5 + 3 = 8）
  const d3OnlineText = await d3Row.locator("text=线上号 已用/配额").innerText();
  expect(d3OnlineText).toContain("0 / 8");

  // 验证现场配额等于两段之和（2 + 1 = 3）
  const d3OfflineText = await d3Row.locator("text=现场号 已用/配额").innerText();
  expect(d3OfflineText).toContain("0 / 3");

  // 验证时间段显示为 2 / 2 段启用
  const d3TimeSlots = await d3Row.locator("text=时间段").innerText();
  expect(d3TimeSlots).toContain("2 / 2 段启用");

  // 验证 D2 的配额保持不变
  const d2OnlineAfter = await d2Row.locator("text=线上号 已用/配额").innerText();
  const d2OfflineAfter = await d2Row.locator("text=现场号 已用/配额").innerText();
  expect(d2OnlineAfter).toBe(d2OnlineInitial);
  expect(d2OfflineAfter).toBe(d2OfflineInitial);
});
