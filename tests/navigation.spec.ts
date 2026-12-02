import { faker } from '@faker-js/faker';
import { test, expect } from '../src/fixtures/test';
import type { BasePage } from '../src/pages/BasePage';

test.describe('Logout & Navigation', () => {
  test(
    'TC-NAV-01: user can log out from the menu',
    { tag: ['@smoke', '@regression'] },
    async ({ loggedIn, loginPage }) => {
      await loggedIn.header.logout();

      await expect(loginPage.loginButton).toBeVisible();
      await expect.soft(loginPage.usernameInput).toBeEmpty();
      await expect.soft(loggedIn.header.openMenuButton).toBeHidden();
    },
  );

  test(
    'TC-NAV-02: pages behind login cannot be opened directly',
    { tag: '@regression' },
    async ({
      loginPage,
      inventoryPage,
      productDetailsPage,
      cartPage,
      checkoutInfoPage,
      checkoutOverviewPage,
      checkoutCompletePage,
    }) => {
      const protectedPages: BasePage[] = [
        inventoryPage,
        productDetailsPage,
        cartPage,
        checkoutInfoPage,
        checkoutOverviewPage,
        checkoutCompletePage,
      ];

      for (const target of protectedPages) {
        await test.step(target.path, async () => {
          await target.goto();

          await expect(loginPage.loginButton).toBeVisible();
          await expect.soft(loginPage.errorMessage).toContainText(/logged in/i);
          await expect.soft(loginPage.errorMessage).toContainText(target.path);
        });
      }
    },
  );

  test(
    'TC-NAV-03: browser Back after logout does not reopen the shop',
    { tag: '@regression' },
    async ({ loggedIn, loginPage, page }) => {
      await loggedIn.header.logout();
      await expect(loginPage.loginButton).toBeVisible();

      await page.goBack();

      await expect(loginPage.loginButton).toBeVisible();
      await expect.soft(loggedIn.productCards).toHaveCount(0);
    },
  );

  test(
    'TC-NAV-04: Reset App State empties the cart and resets the product buttons',
    { tag: '@regression' },
    async ({ loggedIn }) => {
      test.fail(true, 'BUG-07: after Reset App State the product buttons still say "Remove" until a reload');

      const picked = faker.helpers.arrayElements(await loggedIn.getProducts(), 2);
      for (const product of picked) {
        await loggedIn.addToCart(product.name);
      }
      await expect(loggedIn.header.cartBadge).toHaveText(String(picked.length));

      await loggedIn.header.resetAppState();

      await expect(loggedIn.header.cartBadge).toBeHidden();
      for (const product of picked) {
        const card = loggedIn.productCard(product.name);
        await expect.soft(card.getByRole('button', { name: /add to cart/i })).toBeVisible();
      }
    },
  );

  test(
    'TC-NAV-05: menu and cart icon lead to the right pages',
    { tag: '@regression' },
    async ({ loggedIn, cartPage, page }) => {
      await test.step('cart icon opens the cart', async () => {
        await loggedIn.header.goToCart();
        await expect(page).toHaveURL(new RegExp(`${cartPage.path}$`));
      });

      await test.step('"All Items" returns to the products', async () => {
        await cartPage.header.goToAllItems();
        await expect(page).toHaveURL(new RegExp(`${loggedIn.path}$`));
        await expect(loggedIn.productCards.first()).toBeVisible();
      });

      await test.step('closing the menu hides its links', async () => {
        await loggedIn.header.openMenu();
        await expect(loggedIn.header.logoutLink).toBeVisible();
        await loggedIn.header.closeMenu();
        await expect(loggedIn.header.logoutLink).toBeHidden();
      });
    },
  );

  test(
    'TC-NAV-06: "About" points to the Sauce Labs website',
    { tag: '@regression' },
    async ({ loggedIn }) => {
      await loggedIn.header.openMenu();

      await expect(loggedIn.header.aboutLink).toBeVisible();
      await expect(loggedIn.header.aboutLink).toHaveAttribute('href', /saucelabs\.com/);
    },
  );
});
