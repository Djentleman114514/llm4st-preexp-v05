import { test, expect } from "../../../shared/fixture.mjs";

test("同库点登记员处理排队车辆叫号与过号逻辑", async ({ openSession }) => {
  const page = await openSession("staff_register", "/#/booking/queue");

  // 获取 V1 和 V2 的初始状态和过号次数
  const v1Row = page.getByText("鲁PB0901").locator("..");
  const v2Row = page.getByText("鲁PB0902").locator("..");

  const v1InitialStatus = await v1Row.getByText("排队中").textContent();
  const v2InitialStatus = await v2Row.getByText("排队中").textContent();

  const v1InitialOvercallCount = await v1Row.getByText("0 / 3").textContent();
  const v2InitialOvercallCount = await v2Row.getByText("0 / 3").textContent();

  // 对 V1 点击「叫号」
  await v1Row.getByRole("button", { name: "叫号" }).click();
  await expect(v1Row.getByText("已叫号")).toBeVisible();

  // 对 V1 点击「过号」
  await v1Row.getByRole("button", { name: "过号" }).click();
  await expect(page.getByText("确定")).toBeVisible();
  await page.getByRole("button", { name: "确定" }).click();

  // 刷新页面
  await page.reload();

  // 验证 V1 过号次数加 1
  const v1UpdatedOvercallCount = await v1Row.getByText("1 / 3").textContent();
  expect(v1UpdatedOvercallCount).toBe("1 / 3");

  // 验证 V2 状态与过号次数未变
  const v2UpdatedStatus = await v2Row.getByText("排队中").textContent();
  const v2UpdatedOvercallCount = await v2Row.getByText("0 / 3").textContent();

  expect(v2UpdatedStatus).toBe(v2InitialStatus);
  expect(v2UpdatedOvercallCount).toBe(v2InitialOvercallCount);
});
