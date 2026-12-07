import { test, expect } from "../../../shared/fixture.mjs";

test("同库点登记员叫号并过号验证", async ({ openSession }) => {
  const page = await openSession("staff_register", "/#/booking/queue");

  // 获取车辆 V1 和 V2 的初始状态与过号次数
  const v1Row = page.locator("table.el-table__body tbody tr").first();
  const v2Row = page.locator("table.el-table__body tbody tr").nth(1);

  const v1Status = await v1Row.locator("td").nth(7).textContent();
  const v1OverdueCount = await v1Row.locator("td").nth(8).textContent();
  const v2Status = await v2Row.locator("td").nth(7).textContent();
  const v2OverdueCount = await v2Row.locator("td").nth(8).textContent();

  // 验证初始状态
  expect(v1Status.trim()).toBe("排队中");
  expect(v2Status.trim()).toBe("排队中");
  expect(v1OverdueCount.trim()).toBe("0 / 3");
  expect(v2OverdueCount.trim()).toBe("0 / 3");

  // 对 V1 点击「叫号」
  await v1Row.locator("button:has-text('叫号')").click();
  await page.waitForTimeout(100); // 等待状态更新

  // 验证 V1 状态变为已叫号
  const updatedV1Status = await v1Row.locator("td").nth(7).textContent();
  expect(updatedV1Status.trim()).toBe("已叫号");

  // 对 V1 点击「过号」
  await v1Row.locator("button:has-text('过号')").click();
  await page.waitForTimeout(100); // 等待过号处理完成

  // 刷新页面
  await page.reload();

  // 再次获取 V1 和 V2 的信息
  const refreshedV1Row = page.locator("table.el-table__body tbody tr").first();
  const refreshedV2Row = page.locator("table.el-table__body tbody tr").nth(1);

  const refreshedV1OverdueCount = await refreshedV1Row.locator("td").nth(8).textContent();
  const refreshedV2OverdueCount = await refreshedV2Row.locator("td").nth(8).textContent();
  const refreshedV2Status = await refreshedV2Row.locator("td").nth(7).textContent();

  // 验证 V1 过号次数增加 1
  expect(refreshedV1OverdueCount.trim()).toBe("1 / 3");

  // 验证 V2 的状态和过号次数未变
  expect(refreshedV2Status.trim()).toBe("排队中");
  expect(refreshedV2OverdueCount.trim()).toBe("0 / 3");
});
