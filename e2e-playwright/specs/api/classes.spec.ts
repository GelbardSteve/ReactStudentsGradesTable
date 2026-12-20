import * as allure from 'allure-js-commons';
import { expect, test } from '../../fixtures/api.fixtures';
import { uniqueName } from '../../src/utils/helpers';

test.describe('Classes API', () => {
  test.beforeEach(async () => {
    await allure.epic('API');
    await allure.feature('Classes');
  });

  test('a created class is in the list', async ({ classesService, testClass }) => {
    const classes = await classesService.list();

    expect(classes).toContainEqual(expect.objectContaining({ id: testClass.id, name: testClass.name, student_count: 0 }));
  });

  test('renames a class', async ({ classesService, testClass }) => {
    const newName = uniqueName('renamed');

    await classesService.rename(testClass.id, newName);

    expect((await classesService.get(testClass.id)).name).toBe(newName);
  });

  test('a duplicate class name returns 409', async ({ api, testClass }) => {
    const response = await api.send('POST', '/classes', { name: testClass.name });

    expect(response.status()).toBe(409);
  });

  test('a deleted class is gone', async ({ api, classesService, testClass }) => {
    expect(await classesService.delete(testClass.id)).toEqual({ deleted: true });

    expect((await api.send('GET', `/classes/${testClass.id}`)).status()).toBe(404);
  });
});
