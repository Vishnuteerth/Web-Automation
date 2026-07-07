import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * InventoryPage
 * -------------
 * Encapsulates the product catalog / inventory screen (`/inventory.html`).
 */
export class InventoryPage extends BasePage {
  private readonly cartBadge: Locator;
  private readonly cartLink: Locator;
  private readonly inventoryItems: Locator;
  private readonly sortDropdown: Locator;

  constructor(page: Page) {
    super(page);
    this.cartBadge = page.locator('.shopping_cart_badge');
    this.cartLink = page.locator('.shopping_cart_link');
    this.inventoryItems = page.locator('.inventory_item');
    this.sortDropdown = page.locator('[data-test="product-sort-container"]');
  }

  async expectLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(/inventory\.html/);
    await expect(this.inventoryItems.first()).toBeVisible();
  }

  /** Returns the "Add to cart" button locator for a given product name. */
  private addToCartButtonFor(productName: string): Locator {
    return this.page
      .locator('.inventory_item')
      .filter({ hasText: productName })
      .locator('button', { hasText: 'Add to cart' });
  }

  /** Returns the "Remove" button locator for a given product name. */
  private removeButtonFor(productName: string): Locator {
    return this.page
      .locator('.inventory_item')
      .filter({ hasText: productName })
      .locator('button', { hasText: 'Remove' });
  }

  async addProductToCart(productName: string): Promise<void> {
    await this.addToCartButtonFor(productName).click();
  }

  async removeProductFromCart(productName: string): Promise<void> {
    await this.removeButtonFor(productName).click();
  }

  async isRemoveButtonVisible(productName: string): Promise<boolean> {
    return this.removeButtonFor(productName).isVisible();
  }

  async getCartBadgeCount(): Promise<number> {
    const visible = await this.cartBadge.isVisible();
    if (!visible) return 0;
    const text = await this.cartBadge.textContent();
    return Number(text?.trim() ?? '0');
  }

  async goToCart(): Promise<void> {
    await this.cartLink.click();
  }

  async sortBy(option: 'az' | 'za' | 'lohi' | 'hilo'): Promise<void> {
    await this.sortDropdown.selectOption(option);
  }

  async getProductNamesInOrder(): Promise<string[]> {
    return this.page.locator('.inventory_item_name').allTextContents();
  }
}
