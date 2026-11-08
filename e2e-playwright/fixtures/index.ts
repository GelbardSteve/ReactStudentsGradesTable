import { test as base } from '@playwright/test';
import { ApiClient } from '../api/ApiClient';
import { analyzeFailure } from '../report/failureAnalysis';
import { FavoritesPage } from '../src/pages/favorite/FavoritesPage';
import { LoginPage } from '../src/pages/login/LoginPage';
import { ClassesPage } from '../src/pages/table/ClassesPage';
import { EditStudentModal } from '../src/pages/table/EditStudentModal';
import { GradesModal } from '../src/pages/table/GradesModal';
import { StudentsPage } from '../src/pages/table/StudentsPage';
import { ClassItem, Fixtures, Student, UserOptions } from '../src/types/interfaces/interfaces';
import { getAuthToken } from '../src/utils/authState';
import testRunData from '../testRunData/testRunData.json';

// Unique per test and run, so parallel tests never share data
const uniqueName = (prefix: string) => `e2e-${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

export const test = base.extend<UserOptions & Fixtures>({
  // The user of the current Playwright project, set in playwright.config.ts
  user: [testRunData[0].user, { option: true }],

  // API client logged in as the current project's user (token from its auth.json)
  api: async ({ request }, use, testInfo) => {
    const api = new ApiClient(request);
    if (testInfo.project.use.storageState) api.setToken(getAuthToken(testInfo.project.name));
    await use(api);
  },
  // Every test creates its own classes; all of them are deleted when the test ends
  classFactory: async ({ api }, use) => {
    const created: ClassItem[] = [];
    await use({
      create: async () => {
        const item = await api.post<ClassItem>('/classes', { name: uniqueName('class') });
        created.push(item);
        return item;
      },
    });
    // Try every delete, even if one fails, then report the failures
    const results = await Promise.allSettled(created.map((item) => api.deleteIfExists(`/classes/${item.id}`)));
    const errors = results.filter((result) => result.status === 'rejected').map((result) => result.reason);
    if (errors.length) throw new AggregateError(errors, `Cleanup failed for ${errors.length} class(es)`);
  },
  testClass: async ({ classFactory }, use) => {
    await use(await classFactory.create());
  },
  // A new student in the test's own class; deleted after the test (404 is fine if the test deleted it).
  // Deleting testClass afterwards also removes its students, as a safety net.
  testStudent: async ({ api, testClass }, use) => {
    const name = uniqueName('student');
    const student = await api.post<Student>(`/classes/${testClass.id}/students`, {
      name,
      student_number: Math.floor(Math.random() * 900_000) + 100_000,
      email: `${name}@example.com`,
      grades: 'Algebra: 92, Geometry: 88',
    });
    await use(student);
    await api.deleteIfExists(`/students/${student.id}`);
  },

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
