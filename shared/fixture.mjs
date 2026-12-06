import { test as base, expect } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const baseUrls = {
  ainong: ['AINONG_FRONTEND_URL', 'http://127.0.0.1:4176'],
  bookstack: ['BOOKSTACK_URL', 'http://127.0.0.1:4180'],
};

function localUrl(value) {
  const url = new URL(value);
  if (!['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname)
      || !['http:', 'https:'].includes(url.protocol) || url.username || url.password) {
    throw new Error('Expected a loopback HTTP URL');
  }
  return url;
}

export function appUrl(app) {
  const [variable, fallback] = baseUrls[app];
  return localUrl(process.env[variable] ?? fallback).origin;
}

export function resetApp(app) {
  if (!(app in baseUrls)) throw new Error(`Unknown app: ${app}`);
  execFileSync('bash', [`shared/${app}_reset.sh`], { cwd: root, stdio: 'inherit' });
}

export async function localContext(browser, app) {
  const baseURL = appUrl(app);
  const allowed = new Set([baseURL]);
  if (app === 'ainong') {
    allowed.add(localUrl(process.env.AINONG_BACKEND_URL ?? 'http://127.0.0.1:48154').origin);
  }
  const context = await browser.newContext({
    baseURL,
    locale: app === 'bookstack' ? 'en-US' : 'zh-CN',
    timezoneId: app === 'bookstack' ? 'Etc/UTC' : 'Asia/Shanghai',
    viewport: { width: 1440, height: 1000 },
    serviceWorkers: 'block',
  });
  await context.route('**/*', route => allowed.has(new URL(route.request().url()).origin)
    ? route.continue()
    : route.abort('blockedbyclient'));
  return context;
}

export function accountFor(app, role) {
  const path = process.env.LLM4ST_ACCOUNTS_FILE;
  if (!path) throw new Error('Set LLM4ST_ACCOUNTS_FILE to the local synthetic account fixture');
  const account = JSON.parse(readFileSync(path, 'utf8'))[app]?.[role];
  if (!account?.username || !account.password) throw new Error(`Missing synthetic account: ${app}/${role}`);
  return account;
}

export async function openRole(browser, app, role, route, initScript) {
  const context = await localContext(browser, app);
  try {
    const page = await context.newPage();
    if (role !== 'anonymous') {
      const account = accountFor(app, role);
      if (app === 'bookstack') {
        await page.goto('/login');
        await page.getByLabel('Email').fill(account.username);
        await page.getByLabel('Password').fill(account.password);
        await page.getByRole('button', { name: 'Log In' }).click();
        await page.waitForURL(url => url.pathname !== '/login');
      } else {
        await page.goto('/#/login');
        await page.getByPlaceholder('用户名').fill(account.username);
        await page.getByPlaceholder('密码').fill(account.password);
        await page.getByRole('button', { name: '登录', exact: true }).click();
        await page.waitForURL(url => !url.hash.startsWith('#/login'));
      }
    }
    if (initScript) {
      await context.addInitScript(initScript);
      await page.evaluate(() => sessionStorage.setItem('__flash_ui_active__', 'true'));
    }
    const dest = new URL(route, appUrl(app));
    if (dest.origin !== appUrl(app)) throw new Error('Route left the selected app');
    await page.goto(dest.href);
    await page.waitForURL(dest.href, { timeout: 15000 });
    return { context, page };
  } catch (error) {
    await context.close();
    throw error;
  }
}

export const test = base.extend({
  app: ['ainong', { option: true }],
  openSession: async ({ browser, app }, use) => {
    resetApp(app);
    const contexts = [];
    try {
      await use(async (role, route = app === 'ainong' ? '/#/login' : '/', initScript) => {
        const { page, context } = await openRole(browser, app, role, route, initScript);
        contexts.push(context);
        return page;
      });
    } finally {
      await Promise.all(contexts.map(context => context.close()));
    }
  },
});

export { expect };
