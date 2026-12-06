import { test, expect } from '../../../shared/fixture.mjs';

test.use({ app: 'bookstack' });

test('BS-E03 compares the profile page total with pages returned by search', async ({ openSession }) => {
  const page = await openSession('bookstack_admin', '/user/admin');
  const totalLabel = page.getByRole('link', { name: /^\d+ Pages?$/ });
  await expect(totalLabel).toBeVisible();
  const total = Number.parseInt(await totalLabel.innerText(), 10);
  expect(Number.isSafeInteger(total)).toBe(true);

  await page.locator('#recent-pages').getByRole('link', { name: 'View All' }).click();
  await expect(page.getByRole('heading', { name: 'Search Results' })).toBeVisible();
  let found = 0;
  const visited = new Set();
  while (true) {
    expect(visited.has(page.url()), 'each search results page is visited once').toBe(false);
    visited.add(page.url());
    found += await page.locator('.entity-list > a.page.entity-list-item').count();
    const next = page.locator('.pagination a[rel="next"]');
    if (!(await next.count())) break;
    await next.click();
  }
  expect(found, 'all returned page items equal the profile total').toBe(total);
});
