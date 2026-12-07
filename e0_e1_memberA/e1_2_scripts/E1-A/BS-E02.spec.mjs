import { test, expect } from "../../../shared/fixture.mjs";

test.use({ app: "bookstack" });

test("Recent Activity 条目读取与相对时间从新到旧排序", async ({ openSession }) => {
  const page = await openSession("bookstack_admin", "/");

  const activityCard = page.locator("#recent-activity");
  await expect(activityCard.getByRole("heading", { name: "Recent Activity" })).toBeVisible();

  const items = activityCard.locator(".activity-list .activity-list-item");
  const count = await items.count();
  expect(count).toBeGreaterThan(0);

  const entries = [];
  for (let i = 0; i < count; i++) {
    const item = items.nth(i);
    const text = (await item.innerText()).replace(/\s+/g, " ").trim();
    const timeText = (await item.locator("small").innerText()).trim();
    expect(text.length).toBeGreaterThan(0);
    expect(timeText.length).toBeGreaterThan(0);
    entries.push({ text, timeText });
  }

  // 每条均包含操作描述、对象名称与相对时间
  for (const entry of entries) {
    expect(entry.text).toContain(entry.timeText);
  }

  // 至少两条可区分时间的活动
  const distinctTimes = new Set(entries.map((e) => e.timeText));
  expect(distinctTimes.size).toBeGreaterThanOrEqual(2);

  // 按页面显示精度解析相对时间（单位：秒），用于比较新旧
  const unitSeconds = {
    second: 1,
    seconds: 1,
    minute: 60,
    minutes: 60,
    hour: 3600,
    hours: 3600,
    day: 86400,
    days: 86400,
    week: 604800,
    weeks: 604800,
    month: 2592000,
    months: 2592000,
    year: 31536000,
    years: 31536000,
  };

  const parseAge = (text) => {
    const m = text.match(/(\d+)\s+(second|seconds|minute|minutes|hour|hours|day|days|week|weeks|month|months|year|years)\s+ago/i);
    expect(m).not.toBeNull();
    return Number(m[1]) * unitSeconds[m[2].toLowerCase()];
  };

  const ages = entries.map((e) => parseAge(e.timeText));

  // 从新到旧：前一条年龄不大于后一条（允许相等）
  for (let i = 0; i < ages.length - 1; i++) {
    expect(ages[i]).toBeLessThanOrEqual(ages[i + 1]);
  }
});
