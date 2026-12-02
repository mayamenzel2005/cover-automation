import { faker } from '@faker-js/faker';
import { test, expect } from '../src/fixtures/test';
import { priority } from '../src/utils/priority';
import { users } from '../src/data/users';

/** How long the slow user may take to see the products (TEST_PLAN: up to 15 s). */
const SLOW_LOGIN_TIMEOUT = 15_000;

test.describe('Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test(
    'TC-LOGIN-01: standard user can log in',
    { tag: ['@smoke', '@regression'], annotation: priority('High') },
    async ({ loginPage, inventoryPage, page }) => {
      await loginPage.login(users.standard);

      await expect(page).toBeOn(inventoryPage);
      await expect(inventoryPage.productCards.first()).toBeVisible();
      await expect(loginPage.errorMessage).toBeHidden();
    },
  );

  test(
    'TC-LOGIN-02: locked-out user is blocked and the error can be closed',
    { tag: '@regression', annotation: priority('Medium') },
    async ({ loginPage, page }) => {
      await loginPage.login(users.lockedOut);

      await expect(loginPage.errorMessage).toBeVisible();
      await expect.soft(loginPage.errorMessage).toContainText(/locked out/i);
      await expect.soft(page).toBeOn(loginPage);

      await loginPage.dismissError();
      await expect(loginPage.errorMessage).toBeHidden();
    },
  );

  test(
    'TC-LOGIN-03: wrong password shows an error',
    { tag: '@regression', annotation: priority('Medium') },
    async ({ loginPage, page }) => {
      await loginPage.login({ ...users.standard, password: faker.internet.password() });

      await expect(loginPage.errorMessage).toBeVisible();
      await expect.soft(loginPage.errorMessage).toContainText(/do not match/i);
      await expect.soft(page).toBeOn(loginPage);
    },
  );

  test(
    'TC-LOGIN-04: username is required',
    { tag: '@regression', annotation: priority('Medium') },
    async ({ loginPage, page }) => {
      await loginPage.login({ ...users.standard, username: '' });

      await expect(loginPage.errorMessage).toBeVisible();
      await expect.soft(loginPage.errorMessage).toContainText(/username.*required/i);
      await expect.soft(page).toBeOn(loginPage);
    },
  );

  test(
    'TC-LOGIN-05: password is required',
    { tag: '@regression', annotation: priority('Medium') },
    async ({ loginPage, page }) => {
      await loginPage.login({ ...users.standard, password: '' });

      await expect(loginPage.errorMessage).toBeVisible();
      await expect.soft(loginPage.errorMessage).toContainText(/password.*required/i);
      await expect.soft(page).toBeOn(loginPage);
    },
  );

  test(
    'TC-LOGIN-06: performance glitch user can log in despite the delay',
    { tag: '@regression', annotation: priority('Low') },
    async ({ loginPage, inventoryPage, page }) => {
      await loginPage.login(users.performanceGlitch);
      // The delay can come before the URL changes or after it, while the products render
      await expect(page).toBeOn(inventoryPage, { timeout: SLOW_LOGIN_TIMEOUT });
      await expect(inventoryPage.productCards.first()).toBeVisible({ timeout: SLOW_LOGIN_TIMEOUT });
    },
  );
});
