import { test, expect } from "../../../shared/fixture.mjs";

test("同库点登记员叫号并过号验证", async ({ openSession }) => {
  const page = await openSession("staff_register", "/#/booking/queue");

  // 获取初始状态和过号次数
  const row1 = page.locator("table.el-table__body tbody tr").nth(0);
  const row2 = page.locator("table.el-table__body tbody tr").nth(1);

  const v1Status = await row1.locator("td").nth(7).textContent();
  const v1OverdueCount = await row1.locator("td").nth(8).textContent();
  const v2Status = await row2.locator("td").nth(7).textContent();
  const v2OverdueCount = await row2.locator("td").nth(8).textContent();

  expect(v1Status.trim()).toBe("排队中");
  expect(v2Status.trim()).toBe("排队中");
  expect(v1OverdueCount.trim()).toBe("0 / 3");
  expect(v2OverdueCount.trim()).toBe("0 / 3");

  // 点击 V1 的「叫号」按钮
  await row1.locator("button:text('叫号')").click();
  await expect(row1.locator("td").nth(7)).toHaveText(/已叫号/);

  // 点击 V1 的「过号」按钮
  await row1.locator("button:text('过号')").click();
  await page.reload();

  // 验证 V1 过号次数加一
  const newV1OverdueCount = await row1.locator("td").nth(8).textContent();
  expect(newV1OverdueCount.trim()).toBe("1 / 3");

  // 验证 V2 状态与过号次数未变
  const newV2Status = await row2.locator("td").nth(7).textContent();
  const newV2OverdueCount = await row2.locator("td").nth(8).textContent();
  expect(newV2Status.trim()).toBe("排队中");
  expect(newV2OverdueCount.trim()).toBe("0 / 3");
});
