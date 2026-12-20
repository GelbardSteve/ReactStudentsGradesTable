import path from 'node:path';
import dotenv from 'dotenv';

// The only place that reads environment variables. Values come from e2e-playwright/.env (see .env.example).
// On CI there is no .env: the same names are set by the pipeline, and they win over .env.
const envFile = path.resolve(__dirname, '../.env');
dotenv.config({ path: envFile, quiet: true });

function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing ${name}. Add it to ${envFile} (see .env.example).`);
  }
  return value;
}

export const config = {
  baseURL: requiredEnv('BASE_URL'),
  apiURL: requiredEnv('API_URL'),
  // The user the tests log in as
  user: {
    email: requiredEnv('ADMIN_EMAIL'),
    password: requiredEnv('ADMIN_PASSWORD'),
  },
  isCI: !!process.env.CI,
  // Optional: explains failed tests in the Allure report (report/failureAnalysis.ts)
  geminiApiKey: process.env.GEMINI_API_KEY,
  geminiModel: process.env.GEMINI_MODEL ?? 'gemini-3.5-flash-lite',
};
