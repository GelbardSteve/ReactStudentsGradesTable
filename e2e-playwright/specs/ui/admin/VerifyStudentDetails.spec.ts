import * as allure from 'allure-js-commons';
import { test } from '../../../fixtures/ui.fixtures';

test('shows the details of a student created via API', async ({ studentsPage, gradesModal, testStudent }) => {
  await allure.epic('Students');
  await allure.feature('Students table');

  await test.step('Open the class students table', async () => {
    await studentsPage.open(testStudent.class_id);
  });

  await test.step('Verify name, number and email in the table', async () => {
    await studentsPage.expectStudentInTable(testStudent);
  });

  await test.step('Verify the grades in the grades modal', async () => {
    await studentsPage.openGrades(testStudent.name);
    await gradesModal.expectGrades([
      { subject: 'Algebra', grade: '92' },
      { subject: 'Geometry', grade: '88' },
    ]);
  });
});
