import { expect, Locator, Page } from '@playwright/test';
import { Student } from '../../types/interfaces/interfaces';
import { BasePage } from '../BasePage';

export class FavoritesPage extends BasePage {
  protected readonly path = '/#/favorites';

  readonly heading: Locator;
  readonly cards: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Favorites', level: 1 });
    this.cards = page.getByTestId('favoriteCard');
  }

  async open() {
    await this.goto();
    await expect(this.heading).toBeVisible();
  }

  card(studentName: string): Locator {
    return this.cards.filter({ has: this.page.getByRole('heading', { name: studentName, exact: true }) });
  }

  async expectFavorite(student: Pick<Student, 'name' | 'student_number'>, className: string) {
    await expect(this.card(student.name)).toBeVisible();
    await expect(this.card(student.name)).toContainText(`${className} · Student ${student.student_number}`);
  }
}
