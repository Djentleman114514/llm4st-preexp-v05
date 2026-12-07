import { test, expect } from "../../../shared/fixture.mjs";

test("设置放号并验证配额", async ({ openSession }) => {
  const page = await openSession("depot_admin", "/#/booking/quota");

  // 计算日期 D2 和 D3
  const today = new Date();
  const d2 = new Date(today);
  d2.setDate(today.getDate() + 3); // D2 是今天 + 3 天
  const d3 = new Date(today);
  d3.setDate(today.getDate() + 4); // D3 是今天 + 4 天

  const formatDate = (date) => {
    return date.toISOString().split("T")[0];
  };

  const d2Str = formatDate(d2);
  const d3Str = formatDate(d3);

  // 查找 D2 行并记录初始值
  const d2Row = page.locator(`//tr[.//span[contains(text(), '${d2Str}')]]`);
  const d2OnlineInitial = (await d2Row.locator("td").nth(5).innerText()).split("/")[1].trim();
  const d2OfflineInitial = (await d2Row.locator("td").nth(6).innerText()).split("/")[1].trim();

  // 点击「设置放号」按钮
  await page.getByRole("button", { name: "设置放号" }).click();

  // 选择 D3 作为放号日期
  await page.getByRole("combobox", { name: "放号日期 *" }).click();
  await page.getByRole("option", { name: d3Str }).click();

  // 输入当日最大车辆配额为 11
  await page.getByRole("spinbutton", { name: "当日最大车辆配额" }).fill("11");

  // 添加上午时间段：08:00-10:00，线上 5，现场 2
  await page.getByRole("button", { name: "加上午段" }).click();
  await page.getByRole("combobox", { name: "开始时间" }).first().selectOption("08:00");
  await page.getByRole("combobox", { name: "结束时间" }).first().selectOption("10:00");
  await page.getByRole("spinbutton", { name: "线上配额" }).first().fill("5");
  await page.getByRole("spinbutton", { name: "现场配额" }).first().fill("2");

  // 添加下午时间段：14:00-16:00，线上 3，现场 1
  await page.getByRole("button", { name: "加下午段" }).click();
  await page.getByRole("combobox", { name: "开始时间" }).last().selectOption("14:00");
  await page.getByRole("combobox", { name: "结束时间" }).last().selectOption("16:00");
  await page.getByRole("spinbutton", { name: "线上配额" }).last().fill("3");
  await page.getByRole("spinbutton", { name: "现场配额" }).last().fill("1");

  // 点击确定保存
  await page.getByRole("button", { name: "确定" }).click();

  // 刷新页面
  await page.reload();

  // 验证 D3 的线上配额等于 8（5+3）
  const d3Row = page.locator(`//tr[.//span[contains(text(), '${d3Str}')]]`);
  const d3OnlineTotal = (await d3Row.locator("td").nth(5).innerText()).split("/")[1].trim();
  expect(d3OnlineTotal).toBe("8");

  // 验证 D3 的现场配额等于 3（2+1）
  const d3OfflineTotal = (await d3Row.locator("td").nth(6).innerText()).split("/")[1].trim();
  expect(d3OfflineTotal).toBe("3");

  // 验证时间段显示为 2 / 2 段启用
  const timeSlotsText = await d3Row.locator("td").nth(7).innerText();
  expect(timeSlotsText).toContain("2 / 2 段启用");

  // 验证当日最大配额为 11
  const maxQuota = await d3Row.locator("td").nth(4).innerText();
  expect(maxQuota).toBe("11");

  // 验证 D2 的线上/现场配额保持初始值不变
  const d2OnlineAfter = (await d2Row.locator("td").nth(5).innerText()).split("/")[1].trim();
  const d2OfflineAfter = (await d2Row.locator("td").nth(6).innerText()).split("/")[1].trim();
  expect(d2OnlineAfter).toBe(d2OnlineInitial);
  expect(d2OfflineAfter).toBe(d2OfflineInitial);
});
