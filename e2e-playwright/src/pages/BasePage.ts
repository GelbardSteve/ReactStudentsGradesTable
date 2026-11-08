import { expect, Locator, Page } from '@playwright/test';

export abstract class BasePage {
  protected readonly path?: string;

  constructor(protected readonly page: Page) {}

  async goto() {
    if (!this.path) throw new Error(`${this.constructor.name} has no path to open`);
    await this.page.goto(this.path);
  }

  async checkModalVisibility(modal: Locator, isVisible: boolean) {
    await expect(modal)[isVisible ? 'toBeVisible' : 'toBeHidden']();
  }
}
