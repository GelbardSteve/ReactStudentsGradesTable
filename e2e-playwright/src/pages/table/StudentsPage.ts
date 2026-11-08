import { expect, Locator, Page } from '@playwright/test';
import { Student } from '../../types/interfaces/interfaces';
import { BasePage } from '../BasePage';

export class StudentsPage extends BasePage {
  protected path = '';

  readonly heading: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: /· Students$/ });
  }

  async open(classId: number) {
    this.path = `/#/classes/${classId}`;
    await this.goto();
    await expect(this.heading).toBeVisible();
  }

  row(studentName: string): Locator {
    return this.page.getByRole('row').filter({ hasText: studentName });
  }

  private cell(studentName: string, label: 'Name' | 'Number' | 'Email') {
    return this.row(studentName).locator(`td[data-label="${label}"]`);
  }

  async expectStudentInTable(student: Pick<Student, 'name' | 'student_number' | 'email'>) {
    await expect(this.cell(student.name, 'Name')).toHaveText(student.name);
    await expect(this.cell(student.name, 'Number')).toHaveText(String(student.student_number));
    await expect(this.cell(student.name, 'Email')).toHaveText(student.email);
  }

  async expectStudentNotListed(studentName: string) {
    await expect(this.row(studentName)).toHaveCount(0);
  }

  async openGrades(studentName: string) {
    await this.row(studentName).getByRole('button', { name: 'View Grades' }).click();
  }

  async openEdit(studentName: string) {
    await this.row(studentName).getByRole('button', { name: 'Edit' }).click();
  }

  async deleteStudentAndConfirm(studentName: string) {
    this.page.once('dialog', (dialog) => dialog.accept());
    await this.row(studentName).getByRole('button', { name: 'Delete' }).click();
  }

  async addToFavorites(studentName: string) {
    await this.row(studentName).getByTitle('Add to favorites').click();
    await expect(this.row(studentName).getByTitle('Remove from favorites')).toBeVisible();
  }
}
