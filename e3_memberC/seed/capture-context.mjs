import { chromium } from '@playwright/test';
import { writeFileSync } from 'node:fs';
import { captureObjectiveSnapshot, formatSnapshotMarkdown } from '../../shared/dom-snapshot.mjs';
import { openRole, resetApp } from '../../shared/fixture.mjs';

const configs = {
  'AN-E11': { route: '/#/booking/control', mapping: 'U1 / U2', first: '陆明远', second: '蒋文博' },
  'AN-E12': { route: '/#/config/announcement', mapping: 'A / B', first: '南仓小麦样品复核安排', second: '北仓粮情巡查安排' },
  'AN-E13': { route: '/#/booking/control', mapping: 'E1 对应 P1 / E2 对应 P2', first: '周景川', second: '沈立新' },
};

const [id, output] = process.argv.slice(2);
const task = configs[id];
if (!task || !output) throw new Error('Usage: capture-context.mjs TASK_ID OUTPUT.md');

resetApp('ainong');
const browser = await chromium.launch({ channel: process.env.LLM4ST_BROWSER_CHANNEL || 'chrome' });
const sections = [`# ${id} 页面上下文`,
  `角色：depot_admin。合成对象 ${task.mapping} 依次对应「${task.first}」「${task.second}」。`];
try {
  const { context, page } = await openRole(browser, 'ainong', 'depot_admin', task.route);
  try {
    const block = task.route.endsWith('/control') ? '.control-page' : 'main';
    const record = async (heading, rootSelector, maxDomChars = 4500) => {
      const snapshot = await captureObjectiveSnapshot(page, { rootSelector, maxDomChars });
      sections.push(formatSnapshotMarkdown(heading, snapshot));
    };
    const row = name => page.getByRole('row').filter({ hasText: name });
    if (id !== 'AN-E12') {
      const tab = id === 'AN-E11' ? '预约限制' : '风险事件';
      await page.getByRole('tab', { name: tab, exact: true }).click();
    }
    await row(task.first).waitFor();
    await row(task.second).waitFor();
    await record(`起始列表 ${task.route}`, block, 6000);

    if (id === 'AN-E12') {
      await row(task.first).getByRole('button', { name: '编辑', exact: true }).click();
      await page.getByPlaceholder('请输入公告正文，支持换行').waitFor();
      await record('公告编辑弹窗', '[role="dialog"]');
    } else {
      const dialog = page.locator('.el-message-box:visible');
      await row(task.first).getByRole('button', { name: id === 'AN-E11' ? '解除' : '冻结', exact: true }).click();
      await dialog.waitFor();
      await record(id === 'AN-E11' ? '解除弹窗' : '冻结弹窗', '.el-message-box');
      if (id === 'AN-E13') {
        await dialog.getByRole('button', { name: '取消' }).click();
        await row(task.second).getByRole('button', { name: '确认', exact: true }).click();
        await dialog.waitFor();
        await record('风险确认弹窗', '.el-message-box');
        await dialog.getByRole('button', { name: '取消' }).click();
        await page.getByRole('tab', { name: '预约限制', exact: true }).click();
        await page.locator('.restriction-pane').waitFor();
        await record('预约限制页签', '.restriction-pane', 2500);
      }
    }
  } finally {
    await context.close();
  }
} finally {
  await browser.close();
}
writeFileSync(output, sections.join('\n\n') + '\n');
