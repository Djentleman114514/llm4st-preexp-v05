import { test as base, expect } from '../../../shared/fixture.mjs';
import { openRole } from '../../../shared/fixture.mjs';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

export const test = base.extend({
  openSession: async ({ browser }, use, testInfo) => {
    const lanes = JSON.parse(readFileSync(process.env.LLM4ST_BENCH_LANES, 'utf8'));
    const lane = lanes[testInfo.parallelIndex];
    if (!lane || !/^ainong_pr_ci_e3bench_[a-f0-9]{10}_[0-3]$/.test(lane.db)) {
      throw new Error('Expected a dedicated benchmark database');
    }
    process.env.AINONG_FRONTEND_URL = lane.frontend;
    process.env.AINONG_BACKEND_URL = lane.backend;
    const snapshot = readFileSync(process.env.LLM4ST_BENCH_SQL);
    const reset = `SET SESSION sql_log_bin=0; DROP DATABASE IF EXISTS \`${lane.db}\`; CREATE DATABASE \`${lane.db}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci; USE \`${lane.db}\`;\n`;
    const started = performance.now();
    execFileSync('mysql', ['--protocol=SOCKET','--user=root','--binary-mode'], {
      input: Buffer.concat([Buffer.from(reset), snapshot]), maxBuffer: 1024 * 1024,
    });
    await testInfo.attach('database-reset-ms', { body: String(Math.round(performance.now()-started)), contentType: 'text/plain' });
    const contexts = [];
    try {
      await use(async (role, route = '/#/login') => {
        const { page, context } = await openRole(browser, 'ainong', role, route);
        contexts.push(context);
        return page;
      });
    } finally {
      await Promise.all(contexts.map(context => context.close()));
    }
  },
});
export { expect };
