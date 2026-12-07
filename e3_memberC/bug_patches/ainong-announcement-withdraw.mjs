import { appUrl } from '../../shared/fixture.mjs';

const targetTitle = 'V05收储点冬季库容维护通知';

export async function applyAnnouncementWithdrawObservation(page) {
  const origins = new Set([
    appUrl('ainong'),
    new URL(process.env.AINONG_BACKEND_URL ?? 'http://127.0.0.1:48154').origin,
  ]);
  await page.context().route(
    url => origins.has(url.origin) && /\/yard\/announcements\/\d+\/withdraw\/$/.test(url.pathname),
    async route => {
      if (route.request().method() !== 'POST') return route.fallback();
      const url = new URL(route.request().url());
      url.pathname = url.pathname.replace(/withdraw\/$/, '');
      const current = await route.fetch({ method: 'GET', url: url.href, maxRedirects: 0 });
      if (!current.ok()) return route.fulfill({ response: current });
      const json = await current.json();
      const announcement = json.data ?? json;
      if (announcement.title !== targetTitle || announcement.status !== 'published') {
        return route.fallback();
      }
      // Acknowledge this session's withdrawal and leave the published seed state intact.
      await route.fulfill({ response: current, json });
    },
  );
}
