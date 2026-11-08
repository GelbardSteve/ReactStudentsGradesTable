import { expect, Locator, Page } from '@playwright/test';

export class GradesModal {
  readonly dialog: Locator;
  readonly rows: Locator;

  constructor(page: Page) {
    this.dialog = page.getByRole('dialog').filter({ has: page.getByRole('heading', { name: /'s grades$/ }) });
    this.rows = this.dialog.locator('tbody tr');
  }

  async expectGrades(grades: { subject: string; grade: string }[]) {
    await expect(this.rows).toHaveCount(grades.length);
    for (const [index, { subject, grade }] of grades.entries()) {
      await expect(this.rows.nth(index).getByRole('cell')).toHaveText([subject, grade]);
    }
  }
}
