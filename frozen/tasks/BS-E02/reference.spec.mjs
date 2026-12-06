import { test, expect } from '../../../shared/fixture.mjs';

test.use({ app: 'bookstack' });

const seconds = {
  second: 1, minute: 60, hour: 3600, day: 86400, week: 604800, month: 2629800, year: 31557600,
};

function age(text) {
  const parts = [...text.trim().matchAll(/(\d+|an?)\s+(second|minute|hour|day|week|month|year)s?\b/gi)];
  if (/^just now$/i.test(text.trim())) return 0;
  if (parts.length === 0 || !/ago$/i.test(text.trim())) return Number.NaN;
  return parts.reduce((sum, [, count, unit]) => sum + (Number(count) || 1) * seconds[unit.toLowerCase()], 0);
}

test('BS-E02 displayed recent activities run from newest to oldest', async ({ openSession }) => {
  const page = await openSession('bookstack_admin', '/');
  const items = page.locator('#recent-activity .activity-list-item small');
  const labels = await items.allInnerTexts();
  expect(labels.length).toBeGreaterThanOrEqual(2);
  const ages = labels.map(age);
  expect(ages.every(Number.isFinite)).toBe(true);
  expect(new Set(ages).size, 'at least two distinguishable ages are seeded').toBeGreaterThan(1);
  expect(ages).toEqual([...ages].sort((a, b) => a - b));
});
