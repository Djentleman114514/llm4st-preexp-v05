import { test, expect } from "../../../shared/fixture.mjs";

test("同库点登记员叫号并过号验证", async ({ openSession }) => {
  const page = await openSession("staff_register", "/#/booking/queue");

  // 获取车辆 V1 和 V2 的初始状态与过号次数
  const v1Row = page.locator(".el-table__body-wrapper tbody tr").first();
  const v2Row = page.locator(".el-table__body-wrapper tbody tr").nth(1);

  const v1Status = await v1Row.locator("td").nth(7).textContent();
  const v1OverdueCount = await v1Row.locator("td").nth(8).textContent();
  const v2Status = await v2Row.locator("td").nth(7).textContent();
  const v2OverdueCount = await v2Row.locator("td").nth(8).textContent();

  expect(v1Status.trim()).toBe("排队中");
  expect(v2Status.trim()).toBe("排队中");

  const initialV1Overdue = parseInt(v1OverdueCount.split("/")[0]);
  const initialV2Overdue = parseInt(v2OverdueCount.split("/")[0]);

  // 对 V1 点击「叫号」
  await v1Row.locator("button:text('叫号')").click();
  await expect(v1Row.locator("td").nth(7)).toContainText("已叫号");

  // 对 V1 点击「过号」
  await v1Row.locator("button:text('过号')").click();
  await page.reload();

  // 验证 V1 过号次数加一
  const newV1OverdueCount = await v1Row.locator("td").nth(8).textContent();
  const newV1Overdue = parseInt(newV1OverdueCount.split("/")[0]);
  expect(newV1Overdue).toBe(initialV1Overdue + 1);

  // 验证 V2 状态与过号次数不变
  const newV2Status = await v2Row.locator("td").nth(7).textContent();
  const newV2OverdueCount = await v2Row.locator("td").nth(8).textContent();
  const newV2Overdue = parseInt(newV2OverdueCount.split("/")[0]);

  expect(newV2Status.trim()).toBe("排队中");
  expect(newV2Overdue).toBe(initialV2Overdue);
});
