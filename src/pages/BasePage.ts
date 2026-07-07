import { Page } from '@playwright/test';

/**
 * BasePage
 * ---------
 * Every Page Object extends this. Keeps shared behaviour (navigation,
 * generic waits) in one place so individual page objects only contain
 * page-specific locators and actions.
 */
export class BasePage {
  constructor(protected readonly page: Page) {}

  async goto(path: string = '/'): Promise<void> {
    await this.page.goto(path);
  }

  async currentUrl(): Promise<string> {
    return this.page.url();
  }
}
