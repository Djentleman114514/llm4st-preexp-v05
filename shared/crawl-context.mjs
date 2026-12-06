import { chromium } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openRole, resetApp } from './fixture.mjs';
import { captureObjectiveSnapshot, formatSnapshotMarkdown } from './dom-snapshot.mjs';

const repo = fileURLToPath(new URL('../', import.meta.url));
const [taskId, outputPath, ...extraRoutes] = process.argv.slice(2);
const { tasks } = JSON.parse(readFileSync(resolve(repo, 'shared/agent_inputs_whitelist.json'), 'utf8'));
const task = tasks.find(item => item.task_id === taskId);
if (!task) throw new Error('Usage: node shared/crawl-context.mjs TASK_ID [OUTPUT.md|-] [SAME_ORIGIN_ROUTE...]');

const { app, route } = task;
const start = app === 'ainong' ? `/#${route}` : route;
const routes = [start, ...extraRoutes];
if (routes.some(value => !value.startsWith('/') || value.startsWith('//') || value.includes('\\'))) {
  throw new Error('Context routes must be local paths');
}
const roles = start === '/#/login' ? ['anonymous'] : task.roles_and_sessions;
resetApp(app);
const browser = await chromium.launch({ channel: process.env.LLM4ST_BROWSER_CHANNEL || 'chrome' });
const sections = [`# ${taskId} 页面上下文`];
try {
  for (const role of roles) {
    const { context, page } = await openRole(browser, app, role, start);
    try {
      for (const path of routes) {
        if (path !== start) await page.goto(path);
        await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {});
        const snapshot = await captureObjectiveSnapshot(page);
        sections.push(formatSnapshotMarkdown(`${role} ${path}`, snapshot));
      }
    } finally {
      await context.close();
    }
  }
} finally {
  await browser.close();
  resetApp(app);
}
writeFileSync(outputPath && outputPath !== '-' ? outputPath : resolve(repo, task.page_context_path), sections.join('\n\n') + '\n');
