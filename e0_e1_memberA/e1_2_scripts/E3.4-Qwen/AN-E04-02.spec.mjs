import { test, expect } from "../../../shared/fixture.mjs";

test("以库点管理员登录进入每日放号页，设置 D3 放号计划并验证", async ({ openSession }) => {
  const page = await openSession("depot_admin", "/#/booking/quota");

  // 步骤 2: 记录 D2 的初始配额值
  const d2Row = page.locator(".el-table__body-wrapper tbody tr").nth(1);
  const d2OnlineText = await d2Row.locator("td").nth(6).locator(".cell").first().textContent();
  const d2OnlineQuota = parseInt(d2OnlineText.split("/")[1]);
  const d2OfflineText = await d2Row.locator("td").nth(7).locator(".cell").first().textContent();
  const d2OfflineQuota = parseInt(d2OfflineText.split("/")[1]);

  // 步骤 3: 点击「设置放号」按钮
  await page.getByRole("button", { name: "设置放号" }).click();

  // 步骤 4: 选择 D3 日期
  const dateInput = page.getByRole("combobox", { name: "放号日期 *" });
  await dateInput.click();
  await page.getByRole("option", { name: "2026-12-09" }).click();

  // 步骤 5: 设置当日最大车辆配额为 11
  const maxQuotaInput = page.getByRole("spinbutton", { name: "当日最大车辆配额" });
  await maxQuotaInput.fill("11");

  // 步骤 6: 配置上午段
  await page.getByRole("button", { name: "加上午段" }).click();
  await page.getByRole("combobox", { name: "开始时间" }).first().selectOption("08:00");
  await page.getByRole("combobox", { name: "结束时间" }).first().selectOption("10:00");
  await page.getByRole("spinbutton", { name: "线上配额" }).first().fill("5");
  await page.getByRole("spinbutton", { name: "现场配额" }).first().fill("2");

  // 步骤 7: 配置下午段
  await page.getByRole("button", { name: "加下午段" }).click();
  await page.getByRole("combobox", { name: "开始时间" }).nth(1).selectOption("14:00");
  await page.getByRole("combobox", { name: "结束时间" }).nth(1).selectOption("16:00");
  await page.getByRole("spinbutton", { name: "线上配额" }).nth(1).fill("3");
  await page.getByRole("spinbutton", { name: "现场配额" }).nth(1).fill("1");

  // 步骤 8: 点击「确定」保存
  await page.getByRole("button", { name: "确定" }).click();

  // 步骤 9: 刷新页面
  await page.reload();

  // 步骤 10: 验证 D3 的线上配额等于 8
  const d3Row = page.locator(".el-table__body-wrapper tbody tr").nth(0);
  const d3OnlineText = await d3Row.locator("td").nth(6).locator(".cell").first().textContent();
  const d3OnlineQuota = parseInt(d3OnlineText.split("/")[1]);
  expect(d3OnlineQuota).toBe(8);

  // 步骤 11: 验证 D3 的现场配额等于 3
  const d3OfflineText = await d3Row.locator("td").nth(7).locator(".cell").first().textContent();
  const d3OfflineQuota = parseInt(d3OfflineText.split("/")[1]);
  expect(d3OfflineQuota).toBe(3);

  // 步骤 12: 验证 D3 的时间段显示为 2 / 2 段启用
  const d3TimeSlotsText = await d3Row.locator("td").nth(8).locator(".cell").first().textContent();
  expect(d3TimeSlotsText).toContain("2 / 2 段启用");

  // 步骤 13: 验证 D3 的当日最大配额为 11
  const d3MaxQuotaText = await d3Row.locator("td").nth(5).locator(".cell").first().textContent();
  const d3MaxQuota = parseInt(d3MaxQuotaText);
  expect(d3MaxQuota).toBe(11);

  // 步骤 14: 验证 D2 的配额未变
  const d2OnlineTextAfter = await d2Row.locator("td").nth(6).locator(".cell").first().textContent();
  const d2OnlineQuotaAfter = parseInt(d2OnlineTextAfter.split("/")[1]);
  const d2OfflineTextAfter = await d2Row.locator("td").nth(7).locator(".cell").first().textContent();
  const d2OfflineQuotaAfter = parseInt(d2OfflineTextAfter.split("/")[1]);
  expect(d2OnlineQuotaAfter).toBe(d2OnlineQuota);
  expect(d2OfflineQuotaAfter).toBe(d2OfflineQuota);
});
