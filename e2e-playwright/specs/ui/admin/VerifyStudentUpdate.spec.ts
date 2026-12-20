import * as allure from 'allure-js-commons';
import { test } from '../../../fixtures/ui.fixtures';

test('updates a student and shows the new details', async ({ studentsPage, editStudentModal, gradesModal, testStudent }) => {
  await allure.epic('Students');
  await allure.feature('Edit student');

  const updated = {
    name: `${testStudent.name}-updated`,
    email: `updated-${testStudent.email}`,
    grades: 'Biology: 75, Chemistry: 81',
  };

  await test.step('Open the class students table', async () => {
    await studentsPage.open(testStudent.class_id);
  });

  await test.step('Open the Edit Student modal', async () => {
    await studentsPage.openEdit(testStudent.name);
    await editStudentModal.checkModalVisibility(editStudentModal.dialog, true);
  });

  await test.step('Fill name, email and grades', async () => {
    await editStudentModal.fillForm(updated);
  });

  await test.step('Submit and verify the modal closes', async () => {
    await editStudentModal.submit();
    await editStudentModal.checkModalVisibility(editStudentModal.dialog, false);
  });

  await test.step('Verify the table shows the new details', async () => {
    await studentsPage.expectStudentInTable({ ...updated, student_number: testStudent.student_number });
  });

  await test.step('Verify the grades modal shows the new grades', async () => {
    await studentsPage.openGrades(updated.name);
    await gradesModal.expectGrades([
      { subject: 'Biology', grade: '75' },
      { subject: 'Chemistry', grade: '81' },
    ]);
  });
});
