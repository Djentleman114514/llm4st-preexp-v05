import { test, expect } from '../../../shared/fixture.mjs';

test.use({ app: 'bookstack' });

const shelfPath = '/shelves/shelf';

function recentlyViewed(page) {
  return page.locator('#recently-viewed a.entity-list-item').evaluateAll(
    links => links.map(link => new URL(link.href).pathname),
  );
}

test('BS-D01 a shelf visit preserves the relative order of other recent items', async ({ openSession }) => {
  const page = await openSession('bookstack_admin', '/');
  const firstOther = page.locator('#recently-viewed a.entity-list-item').filter({
    hasNot: page.getByRole('heading', { name: 'Shelf', exact: true }),
  }).first();
  // Normalize the starting history by visiting an existing entry before taking the baseline.
  await firstOther.click();
  await page.goto('/');
  const before = await recentlyViewed(page);
  expect(before.length).toBeGreaterThan(1);
  expect(before[0]).not.toBe(shelfPath);

  await page.goto('/shelves');
  await page.getByRole('link', { name: 'Shelf', exact: true }).first().click();
  await page.goto('/');
  const after = await recentlyViewed(page);
  expect(after[0]).toBe(shelfPath);
  expect(after.filter(path => path !== shelfPath)).toEqual(before.filter(path => path !== shelfPath));
});
