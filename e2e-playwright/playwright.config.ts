import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '.env') });

import { defineConfig, devices } from '@playwright/test';
import { authFile } from './src/utils/authState';
import { UserOptions } from './src/types/interfaces/interfaces';
import testRunData from './testRunData/testRunData.json';

const isCI = !!process.env.CI;
const baseURL = process.env.BASE_URL ?? 'http://localhost:3000';
const apiURL = process.env.API_URL ?? 'http://localhost:4000';

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig<UserOptions>({
  testDir: './specs',
  testMatch: '**/*.spec.ts',
  globalTeardown: './global-teardown.ts',
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 8,

  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['allure-playwright', { resultsDir: 'allure-results' }],
  ],

  use: {
    baseURL,
    testIdAttribute: 'data-test-specifier',
    headless: true,
    video: 'retain-on-failure',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },

  // Starts the API and the React app before the tests and stops them after.
  // Locally, servers that are already running are reused.
  webServer: [
    {
      name: 'API',
      cwd: path.resolve(__dirname, '../ServerMySQL'),
      command: 'node index.js',
      url: `${apiURL}/classes`,
      reuseExistingServer: !isCI,
      timeout: 60_000,
      // Emails are printed to the log when there is no RESEND_API_KEY
      stdout: 'pipe',
      env: { PORT: new URL(apiURL).port, APP_URL: baseURL },
    },
    {
      name: 'Web',
      cwd: path.resolve(__dirname, '../reactApp'),
      // CI: production build served as static files. Locally: the dev server.
      command: isCI
        ? `npm run build && python3 -m http.server ${new URL(baseURL).port} --directory build 2>/dev/null`
        : 'npm start',
      url: baseURL,
      reuseExistingServer: !isCI,
      timeout: 180_000,
      env: {
        REACT_APP_API_URL: apiURL,
        PORT: new URL(baseURL).port,
        BROWSER: 'none',
        CI: 'false', // CRA would otherwise fail the build on lint warnings
      },
    },
  ],

  projects: [
    // Logs in once per user and saves each user's auth.json
    { name: 'setup', testMatch: /auth\.setup\.ts/ },

    // Login tests must start logged out: no saved session
    { name: 'auth', testDir: './specs/auth', use: { ...devices['Desktop Chrome'], user: testRunData[0].user } },

    // One project per user, from testRunData.json; all run in parallel
    ...testRunData.map(({ project, specs, user }) => ({
      name: project,
      testDir: path.resolve(__dirname, specs),
      dependencies: ['setup'],
      use: { ...devices['Desktop Chrome'], storageState: authFile(project), user },
    })),
  ],
});
