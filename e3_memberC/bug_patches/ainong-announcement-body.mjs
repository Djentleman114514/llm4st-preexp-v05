import { appUrl } from '../../shared/fixture.mjs';

const originForBackend = () => new URL(process.env.AINONG_BACKEND_URL ?? 'http://127.0.0.1:48154').origin;
const titleA = '南仓小麦样品复核安排';
const titleB = '北仓粮情巡查安排';

export async function applyAnnouncementBodyObservation(page) {
  const origins = new Set([appUrl('ainong'), originForBackend()]);
  let savedBody;
  await page.context().route(
    url => origins.has(url.origin) && /\/yard\/announcements\/(?:\d+\/)?$/.test(url.pathname),
    async route => {
      const method = route.request().method();
      if (method !== 'PATCH' && (method !== 'GET' || savedBody === undefined)) return route.fallback();
      const response = await route.fetch({ maxRedirects: 0 });
      if (!response.ok()) return route.fulfill({ response });
      const result = await response.json();
      const data = result.data ?? result;
      if (method === 'PATCH' && data.title === titleA) savedBody = data.body;
      if (method === 'GET') {
        for (const record of data.results ?? [data]) {
          if (record.title === titleB) record.body = savedBody;
        }
      }
      await route.fulfill({ response, json: result });
    },
  );
}
