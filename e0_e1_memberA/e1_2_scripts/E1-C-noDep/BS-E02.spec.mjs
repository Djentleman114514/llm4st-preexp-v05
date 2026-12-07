import { test, expect } from "../../../shared/fixture.mjs";

test.use({ app: "bookstack" });

test("Recent Activity 条目读取、时间可区分性与从新到旧排序", async ({ openSession }) => {
  const page = await openSession("bookstack_admin", "/");

  const activityCard = page.locator("#recent-activity");
  await expect(activityCard).toBeVisible();
  await expect(activityCard.getByRole("heading", { name: "Recent Activity" })).toBeVisible();

  const items = activityCard.locator(".activity-list .activity-list-item");
  await expect(items).toHaveCount(6);

  // 读取每条活动条目的描述、关联对象名称与相对时间
  const entries = [];
  const count = await items.count();
  for (let i = 0; i < count; i++) {
    const item = items.nth(i);
    const timeText = (await item.locator("small").innerText()).trim();
    const links = item.locator("a");
    const linkCount = await links.count();
    const linkTexts = [];
    for (let j = 0; j < linkCount; j++) {
      linkTexts.push((await links.nth(j).innerText()).trim());
    }
    const fullText = (await item.innerText()).trim();
    entries.push({ fullText, timeText, linkTexts });
  }

  // 每条均包含活动描述、关联对象名称与相对时间文本
  for (const entry of entries) {
    expect(entry.timeText.length).toBeGreaterThan(0);
    expect(entry.linkTexts.length).toBeGreaterThanOrEqual(2);
    expect(entry.fullText.length).toBeGreaterThan(0);
  }

  // 至少存在两种可区分的时间值
  const distinctTimes = new Set(entries.map((e) => e.timeText));
  expect(distinctTimes.size).toBeGreaterThanOrEqual(2);

  // 按页面显示精度将相对时间映射为可比较的数值（单位：小时）
  const unitToHours = {
    "second": 1 / 3600,
    "seconds": 1 / 3600,
    "minute": 1 / 60,
    "minutes": 1 / 60,
    "hour": 1,
    "hours": 1,
    "day": 24,
    "days": 24,
    "week": 24 * 7,
    "weeks": 24 * 7,
    "month": 24 * 30,
    "months": 24 * 30,
    "year": 24 * 365,
    "years": 24 * 365,
  };

  const parseRelative = (text) => {
    const m = text.match(/^(\d+)\s+([a-zA-Z]+)\s+ago$/);
    if (!m) return null;
    const value = parseInt(m[1], 10);
    const unit = m[2].toLowerCase();
    const factor = unitToHours[unit];
    if (factor === undefined) return null;
    return value * factor;
  };

  const parsed = entries.map((e) => parseRelative(e.timeText));
  for (const p of parsed) {
    expect(p).not.toBeNull();
  }

  // 从新到旧：后一条的时间不早于前一条（数值上不小于前一条）
  for (let i = 1; i < parsed.length; i++) {
    expect(parsed[i]).toBeGreaterThanOrEqual(parsed[i - 1]);
  }
});
