import { test, expect } from '../../../shared/fixture.mjs';

test.use({ app: 'bookstack' });

test('BS-E04 compares the Page Template creation metadata in two views', async ({ openSession }) => {
  const page = await openSession('bookstack_admin', '/');
  const activity = page.locator('#recent-activity .activity-list-item').filter({ hasText: 'created page' }).filter({
    has: page.getByRole('link', { name: 'Page Template', exact: true }),
  });
  await expect(activity).toHaveCount(1);
  const actor = (await activity.getByRole('link').first().innerText()).trim();
  const time = (await activity.locator('small').innerText()).trim();
  expect(time).not.toBe('');

  await activity.getByRole('link', { name: 'Page Template', exact: true }).click();
  const details = page.locator('#page-details .entity-meta-item').filter({ hasText: /^\s*Created\b/ });
  await expect(details.getByRole('link')).toHaveText(actor);
  await expect(details.locator('span[title]')).toHaveText(time);
});
