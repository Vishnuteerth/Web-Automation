import { test, expect } from '../../src/fixtures/pages.fixture';
import { USERS, INVALID_USER } from '../../src/test-data/users';

test.describe('Login Module', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.open();
  });

  test(
    'Positive: standard user can log in with valid credentials @smoke @regression',
    async ({ loginPage, inventoryPage }) => {
      const user = USERS.standard;
      await loginPage.login(user.username, user.password);

      await inventoryPage.expectLoaded();
      expect(await inventoryPage.currentUrl()).toContain('/inventory.html');
    },
  );

  test(
    'Negative: login fails with invalid credentials @smoke @regression',
    async ({ loginPage }) => {
      await loginPage.login(INVALID_USER.username, INVALID_USER.password);

      await loginPage.expectErrorVisible();
      const message = await loginPage.getErrorMessage();
      expect(message).toContain('Username and password do not match');
    },
  );

  test(
    'Negative: locked out user is blocked from logging in @regression',
    async ({ loginPage }) => {
      const user = USERS.lockedOut;
      await loginPage.login(user.username, user.password);

      await loginPage.expectErrorVisible();
      const message = await loginPage.getErrorMessage();
      expect(message).toContain('locked out');
    },
  );
});
