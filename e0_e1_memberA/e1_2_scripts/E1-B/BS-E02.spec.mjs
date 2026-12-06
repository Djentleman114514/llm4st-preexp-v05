import { test, expect } from "../../../shared/fixture.mjs";

test.use({ app: "bookstack" });

test("Recent Activity 条目读取与时间排序验证", async ({ openSession }) => {
  const page = await openSession("bookstack_admin", "/");

  const card = page.locator("#recent-activity");
  await expect(card).toBeVisible();
  await expect(card.getByRole("heading", { name: "Recent Activity" })).toBeVisible();

  const items = card.locator(".activity-list .activity-list-item");
  await expect(items).toHaveCount(6);

  // 逐条读取：活动描述、目标对象链接文本、相对时间
  const entries = [];
  for (let i = 0; i < 6; i++) {
    const item = items.nth(i);
    const timeText = (await item.locator("small").innerText()).trim();
    const links = item.locator("a");
    const linkCount = await links.count();
    const linkTexts = [];
    for (let j = 0; j < linkCount; j++) {
      linkTexts.push((await links.nth(j).innerText()).trim());
    }
    const fullText = (await item.innerText()).trim();
    entries.push({ timeText, linkTexts, fullText });
  }

  // 每条均包含相对时间文本
  for (const e of entries) {
    expect(e.timeText.length).toBeGreaterThan(0);
  }

  // 至少两种不同时间显示值
  const distinctTimes = new Set(entries.map((e) => e.timeText));
  expect(distinctTimes.size).toBeGreaterThanOrEqual(2);

  // 时间等级映射：小时级 < 天级 < 年级
  const rankOf = (t) => {
    if (/hour/i.test(t)) return 1;
    if (/day/i.test(t)) return 2;
    if (/year/i.test(t)) return 3;
    return 0;
  };

  // 相邻条目从新到旧（等级不递减）
  for (let i = 1; i < entries.length; i++) {
    expect(rankOf(entries[i - 1].timeText)).toBeLessThanOrEqual(
      rankOf(entries[i].timeText)
    );
  }

  // 核对每条的目标对象链接文本与活动描述
  const expected = [
    { action: "created shelf", target: "Shelf" },
    { action: "created page", target: "Page" },
    { action: "created page", target: "Page Template" },
    { action: "commented on", target: "Page Template" },
    { action: "created page", target: "Page 1" },
    { action: "created page", target: "Page" },
  ];

  for (let i = 0; i < expected.length; i++) {
    const e = entries[i];
    expect(e.fullText).toContain(expected[i].action);
    // 目标对象链接文本应出现在该条目的链接中
    expect(e.linkTexts).toContain(expected[i].target);
  }
});
