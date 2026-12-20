import { test as base } from '@playwright/test';
import { ApiClient } from '../api/apiClient/apiClient';
import { AuthService } from '../api/services/authService';
import { ClassesService } from '../api/services/classesService';
import { StudentsService } from '../api/services/studentsService';
import { config } from '../config/config';
import { ApiFixtures, ApiWorkerFixtures } from '../src/types/interfaces/interfaces';
import { uniqueName, uniqueStudent } from '../src/utils/helpers';

// Fixtures for API tests: no browser and no saved login.
// UI tests build on these (ui.fixtures.ts) only to create their test data.
export const test = base.extend<ApiFixtures, ApiWorkerFixtures>({
  apiRequest: [
    async ({ playwright }, use) => {
      const context = await playwright.request.newContext({ baseURL: config.apiURL });
      await use(context);
      await context.dispose();
    },
    { scope: 'worker' },
  ],

  // Logged in once per worker, as the user from .env; logs out when the worker ends
  api: [
    async ({ apiRequest }, use) => {
      const client = new ApiClient(apiRequest);
      const auth = new AuthService(client);

      const { token } = await auth.login(config.user);
      client.setToken(token);
      await use(client);

      await auth.logout();
    },
    { scope: 'worker' },
  ],

  classesService: async ({ api }, use) => {
    await use(new ClassesService(api));
  },
  studentsService: async ({ api }, use) => {
    await use(new StudentsService(api));
  },

  // A new class for this test only; deleted when the test ends (404 is fine if the test deleted it)
  testClass: async ({ classesService }, use) => {
    const item = await classesService.create(uniqueName('class'));
    await use(item);
    await classesService.deleteIfExists(item.id);
  },

  // A new student in the test's own class; deleted when the test ends
  testStudent: async ({ studentsService, testClass }, use) => {
    const student = await studentsService.create(testClass.id, uniqueStudent());
    await use(student);
    await studentsService.deleteIfExists(student.id);
  },
});

export { expect } from '@playwright/test';
