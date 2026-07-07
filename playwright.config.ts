import { defineConfig, devices } from '@playwright/test';
import * as dotenv from 'dotenv';

dotenv.config();

const BASE_URL = process.env.BASE_URL ?? 'https://www.saucedemo.com';
const isAllureEnabled = process.env.ALLURE_REPORT === 'true';
const reporters = [
  ['html', { open: 'never', outputFolder: 'playwright-report' }],
  ['list'],
  ...(isAllureEnabled ? [['allure-playwright', { resultsDir: 'allure-results', outputFolder: 'allure-report', suiteTitle: false }] as const] : []),
  ...(process.env.CI ? [['github'] as const] : []),
];

/**
 * Playwright configuration.
 * BASE_URL is environment-driven (.env) so switching environments never
 * requires touching a single test file.
 */
export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  expect: { timeout: 8_000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: reporters,
  use: {
    baseURL: BASE_URL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 10_000,
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],
});
