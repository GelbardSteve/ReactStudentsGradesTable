import { analyzeFailure } from '../report/failureAnalysis';
import { FavoritesPage } from '../src/pages/favorite/FavoritesPage';
import { LoginPage } from '../src/pages/login/LoginPage';
import { ClassesPage } from '../src/pages/table/ClassesPage';
import { EditStudentModal } from '../src/pages/table/EditStudentModal';
import { GradesModal } from '../src/pages/table/GradesModal';
import { StudentsPage } from '../src/pages/table/StudentsPage';
import { UiFixtures } from '../src/types/interfaces/interfaces';
import { test as apiTest } from './api.fixtures';

// Fixtures for UI tests: page objects. Test data (testClass, testStudent) comes from the API fixtures.
export const test = apiTest.extend<UiFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  classesPage: async ({ page }, use) => {
    await use(new ClassesPage(page));
  },
  studentsPage: async ({ page }, use) => {
    await use(new StudentsPage(page));
  },
  editStudentModal: async ({ page }, use) => {
    await use(new EditStudentModal(page));
  },
  gradesModal: async ({ page }, use) => {
    await use(new GradesModal(page));
  },
  favoritesPage: async ({ page }, use) => {
    await use(new FavoritesPage(page));
  },

  // Runs for every test: on failure, adds a Gemini explanation to the Allure test description
  failureAnalysis: [
    async ({ page }, use, testInfo) => {
      await use();
      if (testInfo.status !== testInfo.expectedStatus) await analyzeFailure(page, testInfo);
    },
    { auto: true },
  ],
});

export { expect } from '@playwright/test';
