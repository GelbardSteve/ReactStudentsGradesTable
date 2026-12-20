import * as allure from 'allure-js-commons';
import { expect, test } from '../../fixtures/api.fixtures';
import { uniqueStudent } from '../../src/utils/helpers';

test.describe('Students API', () => {
  test.beforeEach(async () => {
    await allure.epic('API');
    await allure.feature('Students');
  });

  test('a created student is in the class list', async ({ studentsService, testClass, testStudent }) => {
    const students = await studentsService.list(testClass.id);

    expect(students).toContainEqual(expect.objectContaining({ id: testStudent.id, name: testStudent.name }));
  });

  test('updates a student', async ({ studentsService, testStudent }) => {
    const updated = await studentsService.update(testStudent.id, { grades: 'Essay: 95' });

    expect(updated).toMatchObject({ id: testStudent.id, name: testStudent.name, grades: 'Essay: 95' });
  });

  test('a duplicate student number in the same class returns 409', async ({ api, testClass, testStudent }) => {
    const duplicate = uniqueStudent({ student_number: testStudent.student_number });

    const response = await api.send('POST', `/classes/${testClass.id}/students`, duplicate);

    expect(response.status()).toBe(409);
  });

  test('a favorite student is in the favorites list', async ({ studentsService, testStudent }) => {
    await studentsService.setFavorite(testStudent.id, true);

    const favorites = await studentsService.listFavorites();

    expect(favorites.map((student) => student.id)).toContain(testStudent.id);
  });

  test('a deleted student is gone from the class', async ({ studentsService, testClass, testStudent }) => {
    expect(await studentsService.delete(testStudent.id)).toEqual({ deleted: true });

    const students = await studentsService.list(testClass.id);

    expect(students.map((student) => student.id)).not.toContain(testStudent.id);
  });
});
