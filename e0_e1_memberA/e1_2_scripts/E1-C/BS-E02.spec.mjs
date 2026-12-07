import { test, expect } from "../../../shared/fixture.mjs";

test.use({ app: "bookstack" });

test("Recent Activity 条目按页面显示精度从新到旧排列", async ({ openSession }) => {
  const page = await openSession("bookstack_admin", "/");

  // U1: 仪表盘加载完成，Recent Activity 区块存在
  const recentActivity = page.locator("#recent-activity");
  await expect(recentActivity).toBeVisible();
  await expect(
    recentActivity.getByRole("heading", { name: "Recent Activity", level: 3 })
  ).toBeVisible();

  // U2: 采集全部活动条目的相对时间文本（按页面显示顺序）
  const items = recentActivity.locator(".activity-list-item");
  const count = await items.count();
  expect(count).toBeGreaterThan(0);

  const timeTexts = [];
  for (let i = 0; i < count; i++) {
    const item = items.nth(i);
    const timeText = (await item.locator("small").innerText()).trim();
    expect(timeText.length).toBeGreaterThan(0);
    timeTexts.push(timeText);
  }
  expect(timeTexts.length).toBe(count);

  // U3: 去重后至少存在 2 个可区分的时间取值
  const distinctTimes = new Set(timeTexts);
  expect(distinctTimes.size).toBeGreaterThanOrEqual(2);

  // U4: 按页面显示精度解析相对时间，逐对比较相邻条目（从新到旧，允许相等）
  const unitToMs = {
    second: 1000,
    minute: 60 * 1000,
    hour: 60 * 60 * 1000,
    day: 24 * 60 * 60 * 1000,
    week: 7 * 24 * 60 * 60 * 1000,
    month: 30 * 24 * 60 * 60 * 1000,
    year: 365 * 24 * 60 * 60 * 1000,
  };

  const parseRelative = (text) => {
    const m = text.match(/^(\d+)\s+(second|minute|hour|day|week|month|year)s?\s+ago$/i);
    expect(m, `无法解析相对时间文本: ${text}`).not.toBeNull();
    return Number(m[1]) * unitToMs[m[2].toLowerCase()];
  };

  const ages = timeTexts.map(parseRelative);

  for (let i = 1; i < ages.length; i++) {
    // 前一条目时间不早于后一条目（age 越小越新）
    expect(
      ages[i - 1],
      `第 ${i} 与第 ${i + 1} 条顺序错误: "${timeTexts[i - 1]}" 早于 "${timeTexts[i]}"`
    ).toBeLessThanOrEqual(ages[i]);
  }
});
