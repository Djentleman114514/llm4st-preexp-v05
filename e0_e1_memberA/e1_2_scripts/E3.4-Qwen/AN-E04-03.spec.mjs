import { test, expect } from "../../../shared/fixture.mjs";

test("以库点管理员登录进入每日放号页，设置 D3 放号计划并验证", async ({ openSession }) => {
  const page = await openSession("depot_admin", "/#/booking/quota");

  // 步骤 2: 记录 D2 的初始配额值
  const d2Row = page.getByRole("row", { name: "2026-12-08" });
  const d2OnlineCell = d2Row.getByText(/(\d+) \/ (\d+)/).nth(0);
  const d2OnlineQuota = await d2OnlineCell.textContent();
  const d2OnlineInitial = d2OnlineQuota.split("/")[1];

  const d2OfflineCell = d2Row.getByText(/(\d+) \/ (\d+)/).nth(1);
  const d2OfflineQuota = await d2OfflineCell.textContent();
  const d2OfflineInitial = d2OfflineQuota.split("/")[1];

  // 步骤 3: 点击「设置放号」按钮
  await page.getByRole("button", { name: "设置放号" }).click();

  // 步骤 4: 选择 D3 日期
  const dateInput = page.getByRole("combobox", { name: "放号日期 *" });
  await dateInput.click();
  await page.getByRole("option", { name: "2026-12-09" }).click();

  // 步骤 5: 设置当日最大车辆配额为 11
  const maxQuotaInput = page.getByRole("spinbutton", { name: "当日最大车辆配额" });
  await maxQuotaInput.fill("11");

  // 步骤 6: 配置上午时间段
  await page.getByRole("button", { name: "加上午段" }).click();
  await page.getByRole("combobox", { name: "开始时间" }).first().selectOption("08:00");
  await page.getByRole("combobox", { name: "结束时间" }).first().selectOption("10:00");
  await page.getByRole("spinbutton", { name: "线上配额" }).first().fill("5");
  await page.getByRole("spinbutton", { name: "现场配额" }).first().fill("2");
  await page.getByRole("switch", { name: "启用时段" }).first().setChecked(true);

  // 步骤 7: 配置下午时间段
  await page.getByRole("button", { name: "加下午段" }).click();
  await page.getByRole("combobox", { name: "开始时间" }).nth(1).selectOption("14:00");
  await page.getByRole("combobox", { name: "结束时间" }).nth(1).selectOption("16:00");
  await page.getByRole("spinbutton", { name: "线上配额" }).nth(1).fill("3");
  await page.getByRole("spinbutton", { name: "现场配额" }).nth(1).fill("1");
  await page.getByRole("switch", { name: "启用时段" }).nth(1).setChecked(true);

  // 步骤 8: 点击「确定」保存
  await page.getByRole("button", { name: "确定" }).click();

  // 步骤 9: 刷新页面
  await page.reload();

  // 步骤 10: 验证 D3 的线上配额为 8
  const d3Row = page.getByRole("row", { name: "2026-12-09" });
  const d3OnlineCell = d3Row.getByText(/(\d+) \/ (\d+)/).nth(0);
  const d3OnlineQuota = await d3OnlineCell.textContent();
  expect(d3OnlineQuota.split("/")[1]).toBe("8");

  // 步骤 11: 验证 D3 的现场配额为 3
  const d3OfflineCell = d3Row.getByText(/(\d+) \/ (\d+)/).nth(1);
  const d3OfflineQuota = await d3OfflineCell.textContent();
  expect(d3OfflineQuota.split("/")[1]).toBe("3");

  // 步骤 12: 验证 D3 的时间段为 2 / 2 段启用
  const d3TimeSlotCell = d3Row.getByText(/(\d+) \/ (\d+) 段启用/);
  expect(await d3TimeSlotCell.textContent()).toBe("2 / 2 段启用");

  // 步骤 13: 验证 D3 的当日最大配额为 11
  const d3MaxQuotaCell = d3Row.getByRole("cell", { name: "11" });
  expect(await d3MaxQuotaCell.textContent()).toBe("11");

  // 步骤 14: 验证 D2 的配额未变
  const d2OnlineCellAfter = d2Row.getByText(/(\d+) \/ (\d+)/).nth(0);
  const d2OnlineQuotaAfter = await d2OnlineCellAfter.textContent();
  expect(d2OnlineQuotaAfter.split("/")[1]).toBe(d2OnlineInitial);

  const d2OfflineCellAfter = d2Row.getByText(/(\d+) \/ (\d+)/).nth(1);
  const d2OfflineQuotaAfter = await d2OfflineCellAfter.textContent();
  expect(d2OfflineQuotaAfter.split("/")[1]).toBe(d2OfflineInitial);
});
