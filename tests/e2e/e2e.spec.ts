import { test, expect } from '../../src/fixtures/pages.fixture';
import { USERS } from '../../src/test-data/users';
import { CheckoutDataBuilder } from '../../src/test-data/checkout-data';

const PRODUCT_NAME = 'Sauce Labs Backpack';

test.describe('End-to-End Flow', () => {
  test(
    'E2E: Login -> Add to cart -> Checkout -> Order confirmed @e2e @regression',
    async ({
      loginPage,
      inventoryPage,
      cartPage,
      checkoutStepOnePage,
      checkoutStepTwoPage,
      checkoutCompletePage,
    }) => {
      // 1. Login
      await loginPage.open();
      await loginPage.login(USERS.standard.username, USERS.standard.password);
      await inventoryPage.expectLoaded();

      // 2. Add product to cart
      await inventoryPage.addProductToCart(PRODUCT_NAME);
      expect(await inventoryPage.getCartBadgeCount()).toBe(1);
      await inventoryPage.goToCart();
      await cartPage.expectLoaded();
      expect(await cartPage.getCartItemNames()).toContain(PRODUCT_NAME);

      // 3. Checkout
      await cartPage.proceedToCheckout();
      await checkoutStepOnePage.expectLoaded();
      await checkoutStepOnePage.fillInfo(CheckoutDataBuilder.valid().build());
      await checkoutStepOnePage.continueToOverview();

      await checkoutStepTwoPage.expectLoaded();
      expect(await checkoutStepTwoPage.getItemNames()).toContain(PRODUCT_NAME);
      await checkoutStepTwoPage.finish();

      // 4. Verify order confirmation
      await checkoutCompletePage.expectLoaded();
      await checkoutCompletePage.expectOrderConfirmed();
    },
  );
});
