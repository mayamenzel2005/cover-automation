import { faker } from '@faker-js/faker';
import { test, expect } from '../src/fixtures/test';
import { users } from '../src/data/users';

test.describe('Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test(
    'TC-LOGIN-01: standard user can log in',
    { tag: ['@smoke', '@regression'] },
    async ({ loginPage, inventoryPage, page }) => {
      await loginPage.login(users.standard);

      await expect(page).toHaveURL(new RegExp(`${inventoryPage.path}$`));
      await expect(inventoryPage.productCards.first()).toBeVisible();
      await expect(loginPage.errorMessage).toBeHidden();
    },
  );

  test(
    'TC-LOGIN-02: locked-out user is blocked and the error can be closed',
    { tag: '@regression' },
    async ({ loginPage, inventoryPage, page }) => {
      await loginPage.login(users.lockedOut);

      await expect(loginPage.errorMessage).toBeVisible();
      await expect.soft(loginPage.errorMessage).toContainText(/locked out/i);
      await expect.soft(page).not.toHaveURL(new RegExp(inventoryPage.path));

      await loginPage.dismissError();
      await expect(loginPage.errorMessage).toBeHidden();
    },
  );

  test(
    'TC-LOGIN-03: wrong password shows an error',
    { tag: '@regression' },
    async ({ loginPage, inventoryPage, page }) => {
      await loginPage.login({ ...users.standard, password: faker.internet.password() });

      await expect(loginPage.errorMessage).toBeVisible();
      await expect.soft(loginPage.errorMessage).toContainText(/do not match/i);
      await expect.soft(page).not.toHaveURL(new RegExp(inventoryPage.path));
    },
  );

  test(
    'TC-LOGIN-04: username is required',
    { tag: '@regression' },
    async ({ loginPage, inventoryPage, page }) => {
      await loginPage.login({ ...users.standard, username: '' });

      await expect(loginPage.errorMessage).toBeVisible();
      await expect.soft(loginPage.errorMessage).toContainText(/username.*required/i);
      await expect.soft(page).not.toHaveURL(new RegExp(inventoryPage.path));
    },
  );

  test(
    'TC-LOGIN-05: password is required',
    { tag: '@regression' },
    async ({ loginPage, inventoryPage, page }) => {
      await loginPage.login({ ...users.standard, password: '' });

      await expect(loginPage.errorMessage).toBeVisible();
      await expect.soft(loginPage.errorMessage).toContainText(/password.*required/i);
      await expect.soft(page).not.toHaveURL(new RegExp(inventoryPage.path));
    },
  );

  test(
    'TC-LOGIN-06: performance glitch user can log in despite the delay',
    { tag: '@regression' },
    async ({ loginPage, inventoryPage, page }) => {
      await loginPage.login(users.performanceGlitch);
      await expect(page).toHaveURL(new RegExp(`${inventoryPage.path}$`), { timeout: 15_000 });
      await expect(inventoryPage.productCards.first()).toBeVisible();
    },
  );
});
