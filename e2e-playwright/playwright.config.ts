import path from 'path';
import { defineConfig, devices } from '@playwright/test';
import { config } from './config/config';
import { authFile } from './src/utils/authState';

const { isCI, baseURL, apiURL } = config;

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './specs',
  testMatch: '**/*.spec.ts',
  globalTeardown: './global-teardown.ts',
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: 8,

  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['allure-playwright', { resultsDir: 'allure-results' }],
    // Read by Jenkins (junit step in Jenkinsfile) for its test results page
    ['junit', { outputFile: 'results/junit.xml' }],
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

  // API and UI tests run on their own: npm run test:api / npm run test:ui (or both: npx playwright test)
  projects: [
    // API tests: no browser, no saved login (fixtures/api.fixtures.ts)
    { name: 'api', testDir: './specs/api' },

    // UI: logs in once and saves the session to auth.json for ui-admin
    { name: 'ui-setup', testDir: './specs/ui', testMatch: /auth\.setup\.ts/ },

    // UI login tests must start logged out: no saved session
    { name: 'ui-auth', testDir: './specs/ui/auth', use: { ...devices['Desktop Chrome'] } },

    // UI tests that start logged in (saved by ui-setup)
    {
      name: 'ui-admin',
      testDir: './specs/ui/admin',
      dependencies: ['ui-setup'],
      use: { ...devices['Desktop Chrome'], storageState: authFile },
    },
  ],
});
