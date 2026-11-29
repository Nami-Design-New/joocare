import fs from 'node:fs';
import { defineConfig, devices } from '@playwright/test';

// Test settings and credentials live in `.env.test` (gitignored by `.env*`).
if (fs.existsSync('.env.test')) {
  process.loadEnvFile('.env.test');
}

const baseURL = process.env.QA_BASE_URL || 'http://localhost:3000';
const webServerCommand = process.env.QA_WEB_SERVER_COMMAND;
const runAllBrowsers = process.env.QA_ALL_BROWSERS === 'true';

const BROWSER_TESTS = /tests[\\/](e2e|ui|accessibility)[\\/].*\.spec\.ts$/;

export default defineConfig({
  testDir: './tests',
  outputDir: './test-results',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: Number(process.env.QA_WORKERS) || 2,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
  ],
  use: {
    baseURL,
    locale: 'en-US',
    launchOptions: { slowMo: Number(process.env.QA_SLOW_MO) || 0 },
    navigationTimeout: 45_000,
    actionTimeout: 15_000,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    {
      name: 'setup',
      testMatch: /auth\.setup\.ts$/,
    },
    {
      name: 'api',
      testMatch: /tests[\\/]api[\\/].*\.spec\.ts$/,
    },
    {
      name: 'desktop-chromium',
      testMatch: BROWSER_TESTS,
      dependencies: ['setup'],
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: 'mobile-chromium',
      testMatch: /tests[\\/]e2e[\\/].*\.spec\.ts$/,
      dependencies: ['setup'],
      use: { ...devices['Pixel 7'] },
    },
    ...(runAllBrowsers
      ? [
          {
            name: 'desktop-firefox',
            testMatch: BROWSER_TESTS,
            dependencies: ['setup'],
            use: { ...devices['Desktop Firefox'] },
          },
          {
            name: 'desktop-webkit',
            testMatch: BROWSER_TESTS,
            dependencies: ['setup'],
            use: { ...devices['Desktop Safari'] },
          },
          {
            name: 'mobile-webkit',
            testMatch: /tests[\\/]e2e[\\/].*\.spec\.ts$/,
            dependencies: ['setup'],
            use: { ...devices['iPhone 13'] },
          },
        ]
      : []),
  ],
  ...(webServerCommand
    ? {
        webServer: {
          command: webServerCommand,
          url: baseURL,
          reuseExistingServer: true,
          timeout: 180_000,
        },
      }
    : {}),
});
