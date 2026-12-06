import { test, expect } from '../../../../shared/fixture.mjs';

test.use({ app: 'bookstack' });

test('BS-E02 dashboard list items are rendered', async ({ openSession }) => {
  const page = await openSession('bookstack_admin', '/');
  const items = page.locator('#recently-viewed a.entity-list-item');
  const titles = await items.allInnerTexts();
  expect(titles.length).toBeGreaterThanOrEqual(2);
  expect(new Set(titles).size).toBeGreaterThan(1);
  for (const title of titles) {
    expect(title.trim().length).toBeGreaterThan(0);
  }
});
