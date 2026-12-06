import { test, expect } from "../../../shared/fixture.mjs";

test("库点管理员为 D3 新建放号计划并校验配额汇总与 D2 不受影响", async ({ openSession }) => {
  const page = await openSession("depot_admin", "/#/booking/quota");

  // 1. 页面加载完成
  await expect(page.getByText("东昌府区运河粮库").first()).toBeVisible();
  await expect(page.getByRole("button", { name: "设置放号" })).toBeVisible();
  const table = page.locator(".el-table__body-wrapper tbody").first();
  await expect(table).toBeVisible();

  // 2. 记录 D2 初始配额
  const d2Row = table.locator("tr", { hasText: "2026-12-08" });
  await expect(d2Row).toHaveCount(1);
  const d2OnlineCell = d2Row.locator("td").nth(5);
  const d2OfflineCell = d2Row.locator("td").nth(6);
  const d2OnlineText = (await d2OnlineCell.innerText()).trim();
  const d2OfflineText = (await d2OfflineCell.innerText()).trim();
  const d2OnlineQuota = d2OnlineText.split("/")[1].trim();
  const d2OfflineQuota = d2OfflineText.split("/")[1].trim();
  expect(d2OnlineQuota).not.toBe("");
  expect(d2OfflineQuota).not.toBe("");

  // 3. 打开设置放号对话框
  await page.getByRole("button", { name: "设置放号" }).click();
  const dialog = page.getByRole("dialog", { name: "设置放号" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("textbox", { name: "收储点 *" })).toBeDisabled();
  await expect(dialog.getByRole("textbox", { name: "收储点 *" })).toHaveValue("东昌府区运河粮库");

  // 4. 选择放号日期 D3
  const dateInput = dialog.getByRole("combobox", { name: "放号日期 *" });
  await dateInput.click();
  await dateInput.fill("2026-12-09");
  await dateInput.press("Enter");
  await expect(dateInput).toHaveValue("2026-12-09");

  // 5. 设置当日最大车辆配额为 11
  const maxQuota = dialog.getByRole("spinbutton", { name: "当日最大车辆配额" });
  await maxQuota.fill("11");
  await expect(maxQuota).toHaveValue("11");

  // 6. 配置第一段（上午）
  const rows = dialog.locator(".el-table__body-wrapper tbody tr");
  await expect(rows).toHaveCount(2);
  const row1 = rows.nth(0);
  const row1Start = row1.getByRole("combobox", { name: "开始时间" });
  const row1End = row1.getByRole("combobox", { name: "结束时间" });
  await row1Start.click();
  await row1Start.fill("08:00");
  await row1Start.press("Enter");
  await row1End.click();
  await row1End.fill("10:00");
  await row1End.press("Enter");
  const row1Online = row1.getByRole("spinbutton", { name: "线上配额" });
  const row1Offline = row1.getByRole("spinbutton", { name: "现场配额" });
  await row1Online.fill("5");
  await row1Offline.fill("2");
  await expect(row1Start).toHaveValue("08:00");
  await expect(row1End).toHaveValue("10:00");
  await expect(row1Online).toHaveValue("5");
  await expect(row1Offline).toHaveValue("2");
  await expect(row1.getByRole("switch", { name: "启用时段" })).toBeChecked();

  // 7. 配置第二段（下午）
  const row2 = rows.nth(1);
  const row2Start = row2.getByRole("combobox", { name: "开始时间" });
  const row2End = row2.getByRole("combobox", { name: "结束时间" });
  await row2Start.click();
  await row2Start.fill("14:00");
  await row2Start.press("Enter");
  await row2End.click();
  await row2End.fill("16:00");
  await row2End.press("Enter");
  const row2Online = row2.getByRole("spinbutton", { name: "线上配额" });
  const row2Offline = row2.getByRole("spinbutton", { name: "现场配额" });
  await row2Online.fill("3");
  await row2Offline.fill("1");
  await expect(row2Start).toHaveValue("14:00");
  await expect(row2End).toHaveValue("16:00");
  await expect(row2Online).toHaveValue("3");
  await expect(row2Offline).toHaveValue("1");
  await expect(row2.getByRole("switch", { name: "启用时段" })).toBeChecked();

  // 合计显示 8 / 11
  await expect(dialog.getByText("合计 8 / 11")).toBeVisible();

  // 8. 保存
  await dialog.getByRole("button", { name: "确定" }).click();
  await expect(dialog).toBeHidden();
  const d3Row = table.locator("tr", { hasText: "2026-12-09" });
  await expect(d3Row).toHaveCount(1);

  // 9. 刷新页面
  await page.reload();
  await expect(page.getByRole("button", { name: "设置放号" })).toBeVisible();
  const tableAfter = page.locator(".el-table__body-wrapper tbody").first();
  const d3RowAfter = tableAfter.locator("tr", { hasText: "2026-12-09" });
  await expect(d3RowAfter).toHaveCount(1);

  // 10. D3 线上配额 = 8
  const d3OnlineText = (await d3RowAfter.locator("td").nth(5).innerText()).trim();
  expect(d3OnlineText.split("/")[1].trim()).toBe("8");

  // 11. D3 现场配额 = 3
  const d3OfflineText = (await d3RowAfter.locator("td").nth(6).innerText()).trim();
  expect(d3OfflineText.split("/")[1].trim()).toBe("3");

  // 12. D3 时间段显示 2 / 2 段启用
  await expect(d3RowAfter.locator("td").nth(7)).toContainText("2 / 2 段启用");

  // 13. D3 当日最大配额 = 11
  await expect(d3RowAfter.locator("td").nth(4)).toHaveText("11");

  // 14. D2 配额保持不变
  const d2RowAfter = tableAfter.locator("tr", { hasText: "2026-12-08" });
  await expect(d2RowAfter).toHaveCount(1);
  const d2OnlineAfter = (await d2RowAfter.locator("td").nth(5).innerText()).trim();
  const d2OfflineAfter = (await d2RowAfter.locator("td").nth(6).innerText()).trim();
  expect(d2OnlineAfter.split("/")[1].trim()).toBe(d2OnlineQuota);
  expect(d2OfflineAfter.split("/")[1].trim()).toBe(d2OfflineQuota);
});
