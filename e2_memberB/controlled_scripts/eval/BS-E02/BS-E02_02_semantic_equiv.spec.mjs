import { test, expect } from '../../../../shared/fixture.mjs';

test.use({ app: 'bookstack' });

const UNIT_SEC = {
  second: 1,
  minute: 60,
  hour: 3600,
  day: 86400,
  week: 604800,
  month: 2629800,
  year: 31557600,
};

function parseRelativeSeconds(label) {
  const cleaned = label.trim().toLowerCase();
  if (cleaned === 'just now') return 0;
  if (!cleaned.endsWith('ago')) return Number.NaN;
  const matches = Array.from(cleaned.matchAll(/(\d+|an?)\s+(second|minute|hour|day|week|month|year)s?\b/g));
  if (matches.length === 0) return Number.NaN;
  let total = 0;
  for (const [, qty, unit] of matches) {
    total += (Number(qty) || 1) * UNIT_SEC[unit];
  }
  return total;
}

test('BS-E02 recent activity timestamps are non-decreasing in age with multiple distinct times', async ({ openSession }) => {
  const page = await openSession('bookstack_admin', '/');
  const timeNodes = page.locator('#recent-activity .activity-list-item small');
  const rawTexts = await timeNodes.allTextContents();
  expect(rawTexts.length >= 2).toBe(true);

  const durations = rawTexts.map(parseRelativeSeconds);
  for (const sec of durations) {
    expect(Number.isFinite(sec)).toBe(true);
  }
  expect(new Set(durations).size >= 2).toBe(true);

  for (let i = 1; i < durations.length; i += 1) {
    expect(durations[i]).toBeGreaterThanOrEqual(durations[i - 1]);
  }
});
