import { test, expect } from "../../../shared/fixture.mjs";

test("同库点登记员叫号并过号验证", async ({ openSession }) => {
  const page = await openSession("staff_register", "/#/booking/queue");

  // 获取车辆 V1 和 V2 的初始状态与过号次数
  const v1Row = page.locator("table.el-table__body tbody tr").first();
  const v2Row = page.locator("table.el-table__body tbody tr").nth(1);

  const v1Plate = await v1Row.locator("td:nth-child(3)").textContent();
  const v1Status = await v1Row.locator("td:nth-child(8) .el-tag__content").textContent();
  const v1PassCount = await v1Row.locator("td:nth-child(9)").textContent();

  const v2Plate = await v2Row.locator("td:nth-child(3)").textContent();
  const v2Status = await v2Row.locator("td:nth-child(8) .el-tag__content").textContent();
  const v2PassCount = await v2Row.locator("td:nth-child(9)").textContent();

  // 对 V1 点击「叫号」
  await v1Row.locator("button:has-text('叫号')").click();
  await expect(v1Row.locator("td:nth-child(8) .el-tag__content")).toHaveText("已叫号");

  // 对 V1 点击「过号」
  await v1Row.locator("button:has-text('过号')").click();
  await page.reload();

  // 验证 V1 过号次数加一
  const newV1PassCount = await v1Row.locator("td:nth-child(9)").textContent();
  expect(newV1PassCount).toBe(`${parseInt(v1PassCount.split(" / ")[0]) + 1} / 3`);

  // 验证 V2 状态和过号次数未变
  const newV2Status = await v2Row.locator("td:nth-child(8) .el-tag__content").textContent();
  const newV2PassCount = await v2Row.locator("td:nth-child(9)").textContent();
  expect(newV2Status).toBe(v2Status);
  expect(newV2PassCount).toBe(v2PassCount);
});
