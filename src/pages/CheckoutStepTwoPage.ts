import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * CheckoutStepTwoPage
 * --------------------
 * Encapsulates the "Checkout: Overview" screen (`/checkout-step-two.html`).
 */
export class CheckoutStepTwoPage extends BasePage {
  private readonly finishButton: Locator;
  private readonly cancelButton: Locator;
  private readonly summaryTotalLabel: Locator;
  private readonly itemNames: Locator;

  constructor(page: Page) {
    super(page);
    this.finishButton = page.locator('#finish');
    this.cancelButton = page.locator('#cancel');
    this.summaryTotalLabel = page.locator('.summary_total_label');
    this.itemNames = page.locator('.inventory_item_name');
  }

  async expectLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(/checkout-step-two\.html/);
  }

  async getItemNames(): Promise<string[]> {
    return this.itemNames.allTextContents();
  }

  async getTotalLabel(): Promise<string> {
    return (await this.summaryTotalLabel.textContent())?.trim() ?? '';
  }

  async finish(): Promise<void> {
    await this.finishButton.click();
  }

  async cancel(): Promise<void> {
    await this.cancelButton.click();
  }
}
