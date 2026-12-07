import { test, expect } from "../../../shared/fixture.mjs";

test("验证叫号和过号功能", async ({ openSession }) => {
  const page = await openSession("staff_register", "/#/booking/queue");

  // 获取初始状态
  const v1Row = page.getByText("鲁PB0901").closest("tr");
  const v2Row = page.getByText("鲁PB0902").closest("tr");

  const v1InitialStatus = await v1Row.getByText("排队中").textContent();
  const v1InitialOverdueCount = await v1Row.getByText(/0 \/ 3/).textContent();
  const v2InitialStatus = await v2Row.getByText("排队中").textContent();
  const v2InitialOverdueCount = await v2Row.getByText(/0 \/ 3/).textContent();

  // 点击 V1 的「叫号」按钮
  await v1Row.getByRole("button", { name: "叫号" }).click();
  await expect(v1Row.getByText("已叫号")).toBeVisible();

  // 点击 V1 的「过号」按钮
  await v1Row.getByRole("button", { name: "过号" }).click();
  await page.reload();

  // 验证 V1 过号次数增加
  const v1OverdueCountAfter = await v1Row.getByText(/1 \/ 3/).textContent();
  expect(v1OverdueCountAfter).toContain("1 / 3");

  // 验证 V2 状态和过号次数未变
  const v2StatusAfter = await v2Row.getByText("排队中").textContent();
  const v2OverdueCountAfter = await v2Row.getByText(/0 \/ 3/).textContent();
  expect(v2StatusAfter).toBe(v2InitialStatus);
  expect(v2OverdueCountAfter).toBe(v2InitialOverdueCount);
});
