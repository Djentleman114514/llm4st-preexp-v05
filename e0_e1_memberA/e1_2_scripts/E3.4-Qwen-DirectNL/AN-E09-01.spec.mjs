import { test, expect } from "../../../shared/fixture.mjs";

test("同库点登记员叫号并过号，验证状态与过号次数", async ({ openSession }) => {
  const page = await openSession("staff_register", "/#/booking/queue");

  // 记录初始状态和过号次数
  const row1 = page.getByRole("row", { name: "1 A001 鲁PB0901 V05-QUEUE-001 赵建军 赵建军 小麦 排队中 0 / 3 2026-12-06 18:05" });
  const row2 = page.getByRole("row", { name: "2 A002 鲁PB0902 V05-QUEUE-002 钱胜利 钱胜利 小麦 排队中 0 / 3 2026-12-06 18:15" });

  const initialCount1 = await row1.getByText("0 / 3").textContent();
  const initialCount2 = await row2.getByText("0 / 3").textContent();

  // 点击「叫号」按钮
  await row1.getByRole("button", { name: "叫号" }).click();
  await expect(row1.getByRole("button", { name: "叫号" })).toBeDisabled();

  // 点击「过号」按钮
  await row1.getByRole("button", { name: "过号" }).click();

  // 刷新页面
  await page.reload();

  // 验证 V1 过号次数加 1
  const updatedCount1 = await row1.getByText("1 / 3").textContent();
  expect(updatedCount1).toBe("1 / 3");

  // 验证 V2 的状态与过号次数未变
  const updatedCount2 = await row2.getByText("0 / 3").textContent();
  expect(updatedCount2).toBe(initialCount2);
});
