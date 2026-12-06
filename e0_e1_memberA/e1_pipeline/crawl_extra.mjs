/**
 * 给 A 认领的齐爱农任务补「交互页/弹窗」上下文，追加到 page_context.md。
 *
 * 与 shared/crawl-context.mjs 的区别：那个只按路由采起点页，这里会真的点开弹窗、下拉、明细页。
 * 产出仍是客观 DOM/ARIA 快照，只含合成数据。
 *
 * 用法：node e0_e1_memberA/e1_pipeline/crawl_extra.mjs AN-E03 [AN-E04 ...]
 */
import { chromium } from '@playwright/test';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openRole, resetApp } from '../../shared/fixture.mjs';
import { captureObjectiveSnapshot, formatSnapshotMarkdown } from '../../shared/dom-snapshot.mjs';

const repo = fileURLToPath(new URL('../../', import.meta.url));
const manifest = JSON.parse(readFileSync(resolve(repo, 'frozen/tasks_frozen.json'), 'utf8'));
const byId = new Map(manifest.tasks.map(t => [t.task_id, t]));

const DAY = n => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/** 每个任务的补充观察步骤：label 会写进 markdown 小节标题 */
const CAPTURES = {
  'AN-E01': [
    {
      label: '登录页 · 停用账号提交失败后的提示',
      role: 'anonymous',
      route: '/#/login',
      steps: async page => {
        const accounts = JSON.parse(readFileSync(process.env.LLM4ST_ACCOUNTS_FILE, 'utf8'));
        const user = accounts.ainong.disabled_user;
        await page.getByPlaceholder('用户名').fill(user.username);
        await page.getByPlaceholder('密码').fill(user.password);
        await page.getByRole('button', { name: '登录', exact: true }).click();
        await page.waitForTimeout(1500);
      },
    },
  ],
  'AN-E02': [
    {
      label: '承运单列表 · 按车牌查询后的结果行',
      role: 'depot_admin',
      route: '/#/booking/order',
      steps: async page => {
        await page.getByPlaceholder('承运单号 / 车牌 / 农户 / 司机').fill('鲁P12345');
        await page.getByRole('button', { name: '查询' }).click();
        await page.waitForTimeout(1200);
      },
    },
    {
      label: '承运单明细页',
      role: 'depot_admin',
      route: '/#/booking/order',
      steps: async page => {
        await page.getByPlaceholder('承运单号 / 车牌 / 农户 / 司机').fill('鲁P12345');
        await page.getByRole('button', { name: '查询' }).click();
        await page.waitForTimeout(1200);
        await page.getByRole('button', { name: 'V05-E02-0001' }).click();
        await page.waitForTimeout(1500);
      },
    },
  ],
  'AN-E03': [
    {
      label: '员工管理 · 新增员工弹窗（含岗位下拉）',
      role: 'depot_admin',
      route: '/#/personnel/staff',
      steps: async page => {
        await page.getByRole('button', { name: '新增员工' }).click();
        await page.waitForTimeout(800);
        await page.locator('.el-dialog .el-select').first().click();
        await page.waitForTimeout(600);
      },
    },
  ],
  'AN-E04': [
    {
      label: '每日放号 · 设置放号弹窗（含两个时间段行）',
      role: 'depot_admin',
      route: '/#/booking/quota',
      steps: async page => {
        await page.getByRole('button', { name: '设置放号' }).click();
        await page.waitForTimeout(800);
        const dialog = page.locator('.el-dialog').filter({ hasText: '设置放号' });
        await dialog.getByRole('button', { name: '加上午段' }).click();
        await dialog.getByRole('button', { name: '加下午段' }).click();
        await page.waitForTimeout(600);
      },
    },
  ],
  'AN-E05': [
    {
      label: `每日放号 · 编辑 ${DAY(2)} 的放号弹窗`,
      role: 'depot_admin',
      route: '/#/booking/quota',
      steps: async page => {
        const row = page.locator('.el-table__body-wrapper tbody tr').filter({ hasText: DAY(2) }).first();
        await row.getByRole('button', { name: '编辑' }).click();
        await page.waitForFunction(
          () => document.querySelectorAll('.el-dialog .el-table__body-wrapper tbody tr').length > 0,
          null,
          { timeout: 10000 },
        );
      },
    },
  ],
  'AN-E14': [
    {
      label: '公告管理 · 待审核状态的操作列（创建人视角）',
      role: 'depot_admin_creator',
      route: '/#/config/announcement',
      steps: async page => {
        const row = page.locator('.el-table__body-wrapper tbody tr').filter({ hasText: 'V05-E14 测试公告' }).first();
        await row.getByRole('button', { name: '提交审核' }).click();
        await page.locator('.el-message-box').getByRole('button', { name: '确定' }).click();
        await page.waitForTimeout(1500);
      },
    },
  ],
};

const taskIds = process.argv.slice(2);
if (!taskIds.length) {
  throw new Error('Usage: node e0_e1_memberA/e1_pipeline/crawl_extra.mjs TASK_ID [TASK_ID ...]');
}

const browser = await chromium.launch({ channel: process.env.LLM4ST_BROWSER_CHANNEL || 'chrome' });
for (const taskId of taskIds) {
  const task = byId.get(taskId);
  if (!task) throw new Error(`Unknown task: ${taskId}`);
  const captures = CAPTURES[taskId] || [];
  if (!captures.length) {
    console.log(`skip ${taskId}: 没有补充观察步骤`);
    continue;
  }
  const spec = JSON.parse(readFileSync(resolve(repo, task.spec_path), 'utf8'));
  const contextPath = resolve(repo, spec.page_context_path);
  const base = existsSync(contextPath) ? readFileSync(contextPath, 'utf8') : `# ${taskId} 页面上下文`;
  const sections = [];
  for (const capture of captures) {
    resetApp('ainong');
    const { context, page } = await openRole(browser, 'ainong', capture.role, capture.route);
    try {
      await capture.steps(page);
      const snapshot = await captureObjectiveSnapshot(page);
      sections.push(formatSnapshotMarkdown(`${capture.role} ${capture.label}`, snapshot));
    } finally {
      await context.close();
    }
  }
  const merged = `${base.trim()}\n\n${sections.join('\n\n')}\n`;
  writeFileSync(contextPath, merged, 'utf8');
  console.log(`ok ${taskId}: +${sections.length} section(s), ${merged.length} chars`);
}
await browser.close();
