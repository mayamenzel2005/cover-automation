import os from 'node:os';
import { defineConfig, devices } from '@playwright/test';
import { env } from './src/utils/env';

const isCI = !!process.env.CI;

/** Browsers to run on. Defined here so the Allure report can list them too. */
const projects = [
  { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
];

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: 1,
  workers: isCI ? 2 : undefined,
  timeout: 30_000,
  expect: { timeout: 5_000 },

  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
    [
      'allure-playwright',
      {
        resultsDir: 'allure-results',
        // Shown in the "Environment" widget of the Allure report
        environmentInfo: {
          'Base URL': env.baseUrl,
          Browsers: projects.map((project) => project.name).join(', '),
          'Node.js': process.version,
          OS: `${os.type()} ${os.release()}`,
          'Run by': isCI ? 'CI' : 'local',
        },
        // Groups failed tests in the "Categories" tab by their error message.
        // allure-playwright reports every error as "failed", so the message is what tells them apart.
        categories: [
          {
            name: 'Timeouts',
            description: 'A page, element or action took too long. Often slowness or an unstable environment.',
            messageRegex: '[\\s\\S]*(Timeout \\d+ms exceeded|Test timeout of \\d+ms exceeded)[\\s\\S]*',
            matchedStatuses: ['failed', 'broken'],
          },
          {
            name: 'Product defects',
            description: 'A check failed: the site did not behave as expected.',
            messageRegex: '[\\s\\S]*(expect\\(|Expected)[\\s\\S]*',
            matchedStatuses: ['failed', 'broken'],
          },
          {
            name: 'Test defects',
            description: 'Any other error: the test code or setup crashed, not a failed check.',
            matchedStatuses: ['failed', 'broken'],
          },
        ],
      },
    ],
  ],

  use: {
    baseURL: env.baseUrl,
    // saucedemo exposes stable `data-test` attributes -> page.getByTestId() uses them
    testIdAttribute: 'data-test',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'on-first-retry',
    actionTimeout: 10_000,
    navigationTimeout: 15_000,
  },

  projects,
});
