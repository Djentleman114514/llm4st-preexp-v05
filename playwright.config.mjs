import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: '.',
  testMatch: '**/*.spec.{mjs,ts}',
  testIgnore: ['**/node_modules/**', '**/runtime/**'],
  fullyParallel: false,
  workers: 1,
  retries: 0,
  repeatEach: Number(process.env.LLM4ST_REPLAYS ?? 2),
  timeout: 90000,
  expect: { timeout: 6000 },
  use: {
    channel: process.env.LLM4ST_BROWSER_CHANNEL || 'chrome',
    actionTimeout: 10000,
    launchOptions: { args: ['--disable-background-networking'] },
  },
  outputDir: 'runtime/browser',
  reporter: [
    ['list'],
    ['json', { outputFile: process.env.LLM4ST_RESULT_JSON ?? 'runtime/replay.json' }],
  ],
});
