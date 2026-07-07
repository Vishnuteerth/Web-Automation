import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * CheckoutCompletePage
 * ---------------------
 * Encapsulates the order confirmation screen (`/checkout-complete.html`).
 */
export class CheckoutCompletePage extends BasePage {
  private readonly completeHeader: Locator;
  private readonly backHomeButton: Locator;

  constructor(page: Page) {
    super(page);
    this.completeHeader = page.locator('.complete-header');
    this.backHomeButton = page.locator('#back-to-products');
  }

  async expectLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(/checkout-complete\.html/);
  }

  async getConfirmationMessage(): Promise<string> {
    return (await this.completeHeader.textContent())?.trim() ?? '';
  }

  async expectOrderConfirmed(): Promise<void> {
    await expect(this.completeHeader).toHaveText('Thank you for your order!');
  }

  async backToProducts(): Promise<void> {
    await this.backHomeButton.click();
  }
}
