import { test as base } from '@playwright/test';
import { users } from '../data/users';
import { CartPage } from '../pages/CartPage';
import { CheckoutCompletePage } from '../pages/CheckoutCompletePage';
import { CheckoutInfoPage } from '../pages/CheckoutInfoPage';
import { CheckoutOverviewPage } from '../pages/CheckoutOverviewPage';
import { InventoryPage } from '../pages/InventoryPage';
import { LoginPage } from '../pages/LoginPage';
import { ProductDetailsPage } from '../pages/ProductDetailsPage';
import type { User } from '../types';

/** Page objects, created fresh for every test. */
type PageFixtures = {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  productDetailsPage: ProductDetailsPage;
  cartPage: CartPage;
  checkoutInfoPage: CheckoutInfoPage;
  checkoutOverviewPage: CheckoutOverviewPage;
  checkoutCompletePage: CheckoutCompletePage;
};

type AuthFixtures = {
  /**
   * The user `loggedIn` logs in as. Defaults to the standard user.
   * Override per file or describe block: test.use({ user: users.problem })
   */
  user: User;
  /** Logs in as `user` through the UI and returns the inventory page. */
  loggedIn: InventoryPage;
};

/** Use this `test` (not the one from @playwright/test) in every spec file. */
export const test = base.extend<PageFixtures & AuthFixtures>({
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  inventoryPage: async ({ page }, use) => use(new InventoryPage(page)),
  productDetailsPage: async ({ page }, use) => use(new ProductDetailsPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkoutInfoPage: async ({ page }, use) => use(new CheckoutInfoPage(page)),
  checkoutOverviewPage: async ({ page }, use) => use(new CheckoutOverviewPage(page)),
  checkoutCompletePage: async ({ page }, use) => use(new CheckoutCompletePage(page)),

  user: [users.standard, { option: true }],

  loggedIn: async ({ loginPage, inventoryPage, user }, use) => {
    await loginPage.goto();
    await loginPage.login(user);
    // Fail here, in setup, if login did not work (e.g. a locked-out user was used).
    await inventoryPage.page.waitForURL(`**${inventoryPage.path}`);
    await use(inventoryPage);
  },
});

/** Playwright's `expect` plus this project's custom matchers (see matchers.ts). */
export { expect } from './matchers';
