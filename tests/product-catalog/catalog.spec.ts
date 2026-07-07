import { test, expect } from '../../src/fixtures/pages.fixture';
import { USERS } from '../../src/test-data/users';

const PRODUCT_NAME = 'Sauce Labs Backpack';

test.describe('Product Catalog Module', () => {
  test.beforeEach(async ({ loginPage, inventoryPage }) => {
    await loginPage.open();
    await loginPage.login(USERS.standard.username, USERS.standard.password);
    await inventoryPage.expectLoaded();
  });

  test(
    'Positive: user can add a product to the cart @smoke @regression',
    async ({ inventoryPage }) => {
      await inventoryPage.addProductToCart(PRODUCT_NAME);

      expect(await inventoryPage.getCartBadgeCount()).toBe(1);
      expect(await inventoryPage.isRemoveButtonVisible(PRODUCT_NAME)).toBe(true);
    },
  );

  test(
    'Negative: removing a product that was never added has no effect on cart count @regression',
    async ({ inventoryPage }) => {
      // Product was never added to the cart in this test — the "Remove"
      // action for it should not be available, and the cart badge should
      // not appear/should remain at 0. This verifies the UI does not allow
      // an invalid state (removing something not in the cart).
      expect(await inventoryPage.isRemoveButtonVisible(PRODUCT_NAME)).toBe(false);
      expect(await inventoryPage.getCartBadgeCount()).toBe(0);
    },
  );

  test(
    'Negative: problem_user renders broken product images (known app defect) @regression',
    async ({ loginPage, inventoryPage, page }) => {
      // Log out of standard_user context by starting fresh as problem_user
      await page.context().clearCookies();
      await loginPage.open();
      await loginPage.login(USERS.problem.username, USERS.problem.password);
      await inventoryPage.expectLoaded();

      // problem_user is a known SauceDemo test account that renders the SAME
      // image for every product (a documented, reproducible UI defect). We
      // assert on that observable behavior rather than an assumed filename.
      const imageSrcs = await page.locator('.inventory_item img').evaluateAll((imgs) =>
        imgs.map((img) => (img as HTMLImageElement).getAttribute('src')),
      );
      const uniqueSrcs = new Set(imageSrcs);
      expect(uniqueSrcs.size).toBe(1);
    },
  );
});
