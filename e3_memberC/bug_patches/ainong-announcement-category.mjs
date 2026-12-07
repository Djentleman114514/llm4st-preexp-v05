import { appUrl } from '../../shared/fixture.mjs';

const predicate = 'if (filters.category && item.category !== filters.category) return false;';

export async function applyAnnouncementCategoryReward(page) {
  const origin = appUrl('ainong');
  let edited = false;
  await page.context().route(
    url => url.origin === origin && url.pathname === '/src/views/config/announcement/index.vue'
      && !url.searchParams.has('type'),
    async route => {
      const headers = await route.request().allHeaders();
      delete headers['if-none-match'];
      delete headers['if-modified-since'];
      const response = await route.fetch({ headers, maxRedirects: 0 });
      const body = await response.text();
      if (body.split(predicate).length !== 2) {
        await route.abort();
        return;
      }
      edited = true;
      await route.fulfill({ response, body: body.replace(predicate, '') });
    },
  );
  await page.reload();
  await page.locator('.filter-bar').waitFor();
  if (!edited) throw new Error('The announcement category reward variant did not apply');
}
