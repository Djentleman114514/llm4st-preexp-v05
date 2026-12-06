import { test, expect } from '../../../../shared/fixture.mjs';

test.use({ app: 'bookstack' });

function recentlyViewed(page) {
  return page.locator('#recently-viewed a.entity-list-item').evaluateAll(
    links => links.map(link => new URL(link.href).pathname),
  );
}

test('BS-D01 revisit recent item and check recently viewed list', async ({ openSession }) => {
  const page = await openSession('bookstack_admin', '/');
  const firstOther = page.locator('#recently-viewed a.entity-list-item').filter({
    hasNot: page.getByRole('heading', { name: 'Shelf', exact: true }),
  }).first();
  await firstOther.click();
  await page.goto('/');
  const before = await recentlyViewed(page);
  expect(before.length).toBeGreaterThan(1);
  const visitedPath = before[0];

  await page.goto(visitedPath);
  await page.goto('/');
  const after = await recentlyViewed(page);
  expect(after[0]).toBe(visitedPath);
  expect(after.slice(1)).toEqual(before.slice(1));
});
