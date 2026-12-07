import { test, expect } from "../../../shared/fixture.mjs";

test("以库点管理员登录进入每日放号页，设置 D3 放号计划并验证", async ({ openSession }) => {
  const page = await openSession("depot_admin", "/#/booking/quota");

  // 步骤 1: 登录并进入每日放号页
  await expect(page.getByText("东昌府区运河粮库")).toBeVisible();
  await expect(page.getByRole("button", { name: "设置放号" })).toBeVisible();

  // 步骤 2: 记录 D2 的初始配额值
  const d2Row = page.getByRole("row", { name: "2026-12-08" });
  const d2OnlineCell = d2Row.getByText(/0 \/ \d+/);
  const d2OfflineCell = d2Row.getByText(/0 \/ \d+/).nth(1);

  await expect(d2OnlineCell).toBeVisible();
  await expect(d2OfflineCell).toBeVisible();

  const d2OnlineInitial = parseInt((await d2OnlineCell.textContent()).split("/")[1]);
  const d2OfflineInitial = parseInt((await d2OfflineCell.textContent()).split("/")[1]);

  // 步骤 3: 点击「设置放号」按钮
  await page.getByRole("button", { name: "设置放号" }).click();
  await expect(page.getByRole("dialog", { name: "设置放号" })).toBeVisible();

  // 步骤 4: 选择 D3 日期
  const dateInput = page.getByRole("combobox", { name: "放号日期 *" });
  await dateInput.click();
  await page.getByRole("option", { name: "2026-12-09" }).click();

  // 步骤 5: 设置当日最大车辆配额为 11
  const maxQuotaInput = page.getByRole("spinbutton", { name: "当日最大车辆配额" });
  await maxQuotaInput.fill("11");

  // 步骤 6: 配置第一个时间段（上午 08:00-10:00）
  await page.getByRole("button", { name: "加上午段" }).click();
  await page.getByRole("combobox", { name: "开始时间" }).first().selectOption("08:00");
  await page.getByRole("combobox", { name: "结束时间" }).first().selectOption("10:00");
  await page.getByRole("spinbutton", { name: "线上配额" }).first().fill("5");
  await page.getByRole("spinbutton", { name: "现场配额" }).first().fill("2");
  await page.getByRole("switch", { name: "启用时段" }).first().click(); // 确保启用

  // 步骤 7: 配置第二个时间段（下午 14:00-16:00）
  await page.getByRole("button", { name: "加下午段" }).click();
  await page.getByRole("combobox", { name: "开始时间" }).nth(1).selectOption("14:00");
  await page.getByRole("combobox", { name: "结束时间" }).nth(1).selectOption("16:00");
  await page.getByRole("spinbutton", { name: "线上配额" }).nth(1).fill("3");
  await page.getByRole("spinbutton", { name: "现场配额" }).nth(1).fill("1");
  await page.getByRole("switch", { name: "启用时段" }).nth(1).click(); // 确保启用

  // 验证合计值
  await expect(page.getByText("合计 8 / 11")).toBeVisible();
  await expect(page.getByText("合计 3 / 11")).toBeVisible();

  // 步骤 8: 点击「确定」保存
  await page.getByRole("button", { name: "确定" }).click();
  await expect(page.getByRole("dialog")).not.toBeVisible();

  // 步骤 9: 刷新页面
  await page.reload();

  // 步骤 10: 验证 D3 的线上配额为 8
  const d3Row = page.getByRole("row", { name: "2026-12-09" });
  const d3OnlineCell = d3Row.getByText(/0 \/ \d+/);
  const d3OnlineQuota = parseInt((await d3OnlineCell.textContent()).split("/")[1]);
  expect(d3OnlineQuota).toBe(8);

  // 步骤 11: 验证 D3 的现场配额为 3
  const d3OfflineCell = d3Row.getByText(/0 \/ \d+/).nth(1);
  const d3OfflineQuota = parseInt((await d3OfflineCell.textContent()).split("/")[1]);
  expect(d3OfflineQuota).toBe(3);

  // 步骤 12: 验证 D3 的时间段显示为 2 / 2 段启用
  const d3TimeSlotCell = d3Row.getByText(/2 \/ 2 段启用/);
  await expect(d3TimeSlotCell).toBeVisible();

  // 步骤 13: 验证 D3 的当日最大配额为 11
  const d3MaxQuotaCell = d3Row.getByText("11");
  await expect(d3MaxQuotaCell).toBeVisible();

  // 步骤 14: 验证 D2 的配额未变
  const d2OnlineCellAfter = d2Row.getByText(/0 \/ \d+/);
  const d2OfflineCellAfter = d2Row.getByText(/0 \/ \d+/).nth(1);

  const d2OnlineAfter = parseInt((await d2OnlineCellAfter.textContent()).split("/")[1]);
  const d2OfflineAfter = parseInt((await d2OfflineCellAfter.textContent()).split("/")[1]);

  expect(d2OnlineAfter).toBe(d2OnlineInitial);
  expect(d2OfflineAfter).toBe(d2OfflineInitial);
});
