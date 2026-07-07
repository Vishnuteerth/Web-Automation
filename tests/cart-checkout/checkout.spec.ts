import { test, expect } from '../../src/fixtures/pages.fixture';
import { USERS } from '../../src/test-data/users';
import { CheckoutDataBuilder } from '../../src/test-data/checkout-data';

const PRODUCT_NAME = 'Sauce Labs Backpack';

test.describe('Shopping Cart / Checkout Module', () => {
  test.beforeEach(async ({ loginPage, inventoryPage }) => {
    await loginPage.open();
    await loginPage.login(USERS.standard.username, USERS.standard.password);
    await inventoryPage.expectLoaded();
    await inventoryPage.addProductToCart(PRODUCT_NAME);
    await inventoryPage.goToCart();
  });

  test(
    'Positive: user can complete the full checkout flow @smoke @regression',
    async ({ cartPage, checkoutStepOnePage, checkoutStepTwoPage, checkoutCompletePage }) => {
      await cartPage.expectLoaded();
      await cartPage.proceedToCheckout();

      await checkoutStepOnePage.expectLoaded();
      await checkoutStepOnePage.fillInfo(CheckoutDataBuilder.valid().build());
      await checkoutStepOnePage.continueToOverview();

      await checkoutStepTwoPage.expectLoaded();
      const items = await checkoutStepTwoPage.getItemNames();
      expect(items).toContain(PRODUCT_NAME);
      await checkoutStepTwoPage.finish();

      await checkoutCompletePage.expectLoaded();
      await checkoutCompletePage.expectOrderConfirmed();
    },
  );

  test(
    'Negative: checkout form shows validation error when postal code is missing @regression',
    async ({ cartPage, checkoutStepOnePage }) => {
      await cartPage.proceedToCheckout();
      await checkoutStepOnePage.expectLoaded();

      await checkoutStepOnePage.fillInfo(
        CheckoutDataBuilder.valid().withoutPostalCode().build(),
      );
      await checkoutStepOnePage.continueToOverview();

      await checkoutStepOnePage.expectErrorVisible();
      const message = await checkoutStepOnePage.getErrorMessage();
      expect(message).toContain('Postal Code is required');
    },
  );

  test(
    'Negative: checkout form shows validation error when first name is missing @regression',
    async ({ cartPage, checkoutStepOnePage }) => {
      await cartPage.proceedToCheckout();
      await checkoutStepOnePage.expectLoaded();

      await checkoutStepOnePage.fillInfo(
        CheckoutDataBuilder.valid().withoutFirstName().build(),
      );
      await checkoutStepOnePage.continueToOverview();

      await checkoutStepOnePage.expectErrorVisible();
      const message = await checkoutStepOnePage.getErrorMessage();
      expect(message).toContain('First Name is required');
    },
  );
});
