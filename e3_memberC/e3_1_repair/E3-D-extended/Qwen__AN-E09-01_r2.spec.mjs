import { test, expect } from "../../../shared/fixture.mjs";

test("同库点登记员叫号并过号验证", async ({ openSession }) => {
  const page = await openSession("staff_register", "/#/booking/queue");

  // 记录初始状态和过号次数
  const v1Row = page.locator("table tbody tr").nth(0);
  const v2Row = page.locator("table tbody tr").nth(1);

  const v1Status = await v1Row.locator("td").nth(7).textContent();
  const v1OverdueCount = await v1Row.locator("td").nth(8).textContent();
  const v2Status = await v2Row.locator("td").nth(7).textContent();
  const v2OverdueCount = await v2Row.locator("td").nth(8).textContent();

  // 点击 V1 的「叫号」按钮
  await v1Row.locator("button", { hasText: "叫号" }).click();

  // 验证 V1 的状态变为「已叫号」
  const newV1Status = await v1Row.locator("td").nth(7).textContent();
  expect(newV1Status).toBe("已叫号");

  // 点击 V1 的「过号」按钮
  await v1Row.locator("button", { hasText: "过号" }).click();

  // 刷新页面
  await page.reload();

  // 验证 V1 的过号次数是否加 1
  const newV1OverdueCount = await v1Row.locator("td").nth(8).textContent();
  const expectedV1OverdueCount = v1OverdueCount.replace(/(\d+)\/(\d+)/, (match, current, max) => `${parseInt(current) + 1}/${max}`);
  expect(newV1OverdueCount).toBe(expectedV1OverdueCount);

  // 验证 V2 的状态和过号次数未变
  const newV2Status = await v2Row.locator("td").nth(7).textContent();
  const newV2OverdueCount = await v2Row.locator("td").nth(8).textContent();
  expect(newV2Status).toBe(v2Status);
  expect(newV2OverdueCount).toBe(v2OverdueCount);
});
