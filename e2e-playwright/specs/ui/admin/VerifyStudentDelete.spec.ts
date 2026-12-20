import * as allure from 'allure-js-commons';
import { test } from '../../../fixtures/ui.fixtures';

test('deletes a student from the table', async ({ studentsPage, testStudent }) => {
  await allure.epic('Students');
  await allure.feature('Delete student');

  await test.step('Open the class students table', async () => {
    await studentsPage.open(testStudent.class_id);
    await studentsPage.expectStudentInTable(testStudent);
  });

  await test.step('Delete the student and confirm', async () => {
    await studentsPage.deleteStudentAndConfirm(testStudent.name);
  });

  await test.step('Verify the student is not in the table', async () => {
    await studentsPage.expectStudentNotListed(testStudent.name);
  });
});
