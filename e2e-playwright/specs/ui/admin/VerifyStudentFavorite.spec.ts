import * as allure from 'allure-js-commons';
import { test } from '../../../fixtures/ui.fixtures';

test('shows a student added to favorites on the Favorites page', async ({ studentsPage, favoritesPage, testClass, testStudent }) => {
  await allure.epic('Students');
  await allure.feature('Favorites');

  await test.step('Open the class students table', async () => {
    await studentsPage.open(testStudent.class_id);
  });

  await test.step('Add the student to favorites', async () => {
    await studentsPage.addToFavorites(testStudent.name);
  });

  await test.step('Verify the student is on the Favorites page', async () => {
    await favoritesPage.open();
    await favoritesPage.expectFavorite(testStudent, testClass.name);
  });
});
