import { Locator, Page } from '@playwright/test';
import { StudentUpdate } from '../../types/interfaces/interfaces';
import { BasePage } from '../BasePage';

export class EditStudentModal extends BasePage {
  readonly dialog: Locator;
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly gradesInput: Locator;
  readonly submitButton: Locator;

  constructor(page: Page) {
    super(page);
    this.dialog = page.getByRole('dialog').filter({ has: page.getByRole('heading', { name: 'Edit Student' }) });
    this.nameInput = this.dialog.getByLabel('Student Name', { exact: true });
    this.emailInput = this.dialog.getByLabel('Student Email', { exact: true });
    this.gradesInput = this.dialog.getByLabel('Student Info', { exact: true });
    this.submitButton = this.dialog.getByRole('button', { name: 'Update Student' });
  }

  async fillForm({ name, email, grades }: StudentUpdate) {
    await this.nameInput.fill(name);
    await this.emailInput.fill(email);
    await this.gradesInput.fill(grades);
  }

  async submit() {
    await this.submitButton.click();
  }
}
