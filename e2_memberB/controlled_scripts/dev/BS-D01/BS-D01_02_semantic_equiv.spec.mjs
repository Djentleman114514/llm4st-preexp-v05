import { test, expect } from '../../../../shared/fixture.mjs';

test.use({ app: 'bookstack' });

async function collectRecentPaths(page) {
  const items = page.locator('#recently-viewed .entity-list a.entity-list-item');
  const count = await items.count();
  const paths = [];
  for (let i = 0; i < count; i += 1) {
    const href = await items.nth(i).getAttribute('href');
    if (href) {
      paths.push(new URL(href, page.url()).pathname);
    }
  }
  return paths;
}

test('BS-D01 shelf visit promotes target shelf while keeping other recent entries ordered', async ({ openSession }) => {
  const page = await openSession('bookstack_admin', '/');
  const nonShelfLink = page.locator('#recently-viewed a.entity-list-item', { hasNotText: 'Shelf' }).first();
  await nonShelfLink.click();
  await page.goto('/');

  const initialOrder = await collectRecentPaths(page);
  expect(initialOrder.length >= 2).toBe(true);
  expect(initialOrder[0] !== '/shelves/shelf').toBe(true);

  await page.getByRole('link', { name: 'Shelves', exact: true }).first().click();
  await page.getByRole('link', { name: 'Shelf', exact: true }).first().click();
  await page.goto('/');

  const updatedOrder = await collectRecentPaths(page);
  expect(updatedOrder[0]).toStrictEqual('/shelves/shelf');

  const expectedRest = initialOrder.filter(p => p !== '/shelves/shelf');
  const actualRest = updatedOrder.filter(p => p !== '/shelves/shelf');
  expect(actualRest.length).toBe(expectedRest.length);
  for (let i = 0; i < expectedRest.length; i += 1) {
    expect(actualRest[i]).toBe(expectedRest[i]);
  }
});
