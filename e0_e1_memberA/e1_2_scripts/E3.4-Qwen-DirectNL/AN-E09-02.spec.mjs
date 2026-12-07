import { test, expect } from "../../../shared/fixture.mjs";

test("验证叫号和过号功能", async ({ openSession }) => {
  const page = await openSession("staff_register", "/#/booking/queue");

  // 获取车辆 V1 和 V2 的初始状态与过号次数
  const v1Row = page.getByText("鲁PB0901").locator("..");
  const v2Row = page.getByText("鲁PB0902").locator("..");

  const v1InitialStatus = await v1Row.getByText("排队中").textContent();
  const v1InitialTimeoutCount = await v1Row.getByText(/(\d+) \/ 3/).textContent();
  const v2InitialStatus = await v2Row.getByText("排队中").textContent();
  const v2InitialTimeoutCount = await v2Row.getByText(/(\d+) \/ 3/).textContent();

  // 对 V1 点击「叫号」
  await v1Row.getByRole("button", { name: "叫号" }).click();
  await expect(v1Row.getByText("已叫号")).toBeVisible();

  // 对 V1 点击「过号」
  await v1Row.getByRole("button", { name: "过号" }).click();
  await page.reload();

  // 验证 V1 的过号次数加 1
  const v1NewTimeoutCount = await v1Row.getByText(/(\d+) \/ 3/).textContent();
  expect(v1NewTimeoutCount).toEqual(`${parseInt(v1InitialTimeoutCount) + 1} / 3`);

  // 验证 V2 的状态与过号次数不变
  const v2NewStatus = await v2Row.getByText("排队中").textContent();
  const v2NewTimeoutCount = await v2Row.getByText(/(\d+) \/ 3/).textContent();
  expect(v2NewStatus).toEqual(v2InitialStatus);
  expect(v2NewTimeoutCount).toEqual(v2InitialTimeoutCount);
});
