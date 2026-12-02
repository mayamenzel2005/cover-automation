import { faker } from '@faker-js/faker';
import { test, expect } from '../src/fixtures/test';
import {
  createCustomer,
  customerWithout,
  invalidCustomerCases,
  requiredCustomerFields,
} from '../src/data/customers';
import type { CartPage } from '../src/pages/CartPage';
import type { InventoryPage } from '../src/pages/InventoryPage';
import type { CustomerInfo, Product } from '../src/types';

const byName = (a: Product, b: Product): number => a.name.localeCompare(b.name);

/** Adds the products to the cart and opens checkout step one. */
async function startCheckoutWith(products: Product[], inventory: InventoryPage, cart: CartPage): Promise<void> {
  for (const product of products) {
    await inventory.addToCart(product.name);
  }
  await inventory.header.goToCart();
  await expect(cart.cartItems).toHaveCount(products.length);
  await cart.checkout();
}

/** "postalCode" -> /postal\s*code.*required/i, so the error must name the right field. */
function requiredErrorFor(field: keyof CustomerInfo): RegExp {
  const words = field.replace(/([A-Z])/g, ' $1').trim().split(' ');
  return new RegExp(`${words.join('\\s*')}.*required`, 'i');
}

test.describe('Checkout', () => {
  test(
    'TC-CHK-01: complete a purchase from cart to confirmation',
    { tag: ['@smoke', '@regression'] },
    async ({ loggedIn, cartPage, checkoutInfoPage, checkoutOverviewPage, checkoutCompletePage }) => {
      const picked = faker.helpers.arrayElements(await loggedIn.getProducts(), 2);

      await startCheckoutWith(picked, loggedIn, cartPage);
      await checkoutInfoPage.fillInfo(createCustomer());
      await checkoutInfoPage.continue();

      await expect(checkoutOverviewPage.orderItems).toHaveCount(picked.length);
      expect((await checkoutOverviewPage.getItems()).sort(byName)).toEqual([...picked].sort(byName));

      await checkoutOverviewPage.finish();
      await expect(checkoutCompletePage.completeHeader).toContainText(/thank you/i);
      await expect.soft(checkoutCompletePage.header.cartBadge).toBeHidden();
    },
  );

  test(
    'TC-CHK-02: every customer field is required',
    { tag: '@regression' },
    async ({ loggedIn, cartPage, checkoutInfoPage, page }) => {
      const picked = faker.helpers.arrayElement(await loggedIn.getProducts());
      await startCheckoutWith([picked], loggedIn, cartPage);

      for (const field of requiredCustomerFields) {
        await test.step(`${field} left empty`, async () => {
          await checkoutInfoPage.goto();
          await checkoutInfoPage.fillInfo(customerWithout(field));
          await checkoutInfoPage.continue();

          await expect(checkoutInfoPage.errorMessage).toBeVisible();
          await expect.soft(checkoutInfoPage.errorMessage).toContainText(requiredErrorFor(field));
          await expect.soft(page).toHaveURL(new RegExp(`${checkoutInfoPage.path}$`));
        });
      }
    },
  );

  test(
    'TC-CHK-03: order totals add up',
    { tag: '@regression' },
    async ({ loggedIn, cartPage, checkoutInfoPage, checkoutOverviewPage }) => {
      const products = await loggedIn.getProducts();
      const picked = faker.helpers.arrayElements(products, { min: 1, max: products.length });

      await startCheckoutWith(picked, loggedIn, cartPage);
      await checkoutInfoPage.fillInfo(createCustomer());
      await checkoutInfoPage.continue();
      await expect(checkoutOverviewPage.orderItems).toHaveCount(picked.length);

      const summary = await checkoutOverviewPage.getSummary();
      const itemsTotal = picked.reduce((sum, p) => sum + p.price, 0);

      expect.soft(summary.subtotal, 'subtotal = sum of item prices').toBeCloseTo(itemsTotal, 2);
      expect.soft(summary.tax, 'tax is charged').toBeGreaterThan(0);
      expect.soft(summary.total, 'total = subtotal + tax').toBeCloseTo(summary.subtotal + summary.tax, 2);
    },
  );

  test(
    'TC-CHK-04: cancelling checkout keeps the cart',
    { tag: '@regression' },
    async ({ loggedIn, cartPage, checkoutInfoPage, checkoutOverviewPage, page }) => {
      const picked = faker.helpers.arrayElements(await loggedIn.getProducts(), 2);
      await startCheckoutWith(picked, loggedIn, cartPage);

      await test.step('cancel on "Your Information" returns to the cart', async () => {
        await checkoutInfoPage.cancel();
        await expect(page).toHaveURL(new RegExp(`${cartPage.path}$`));
        await expect(cartPage.cartItems).toHaveCount(picked.length);
      });

      await test.step('cancel on the overview returns to the products, cart unchanged', async () => {
        await cartPage.checkout();
        await checkoutInfoPage.fillInfo(createCustomer());
        await checkoutInfoPage.continue();
        await checkoutOverviewPage.cancel();
        await expect(page).toHaveURL(new RegExp(`${loggedIn.path}$`));
        await expect(loggedIn.header.cartBadge).toHaveText(String(picked.length));
      });
    },
  );

  test(
    'TC-CHK-05: checkout is not possible with an empty cart',
    { tag: '@regression' },
    async ({ loggedIn, cartPage, page }) => {
      test.fail(true, 'BUG-01: an order can be completed with an empty cart');

      await loggedIn.header.goToCart();
      await expect(cartPage.cartItems).toHaveCount(0);
      await cartPage.checkout();

      await expect(page).toHaveURL(new RegExp(`${cartPage.path}$`));
    },
  );

  test(
    'TC-CHK-06: invalid customer details are rejected',
    { tag: '@regression' },
    async ({ loggedIn, cartPage, checkoutInfoPage, checkoutOverviewPage }) => {
      test.fail(true, 'BUG-02: the form only checks for empty fields and accepts any other value');

      const picked = faker.helpers.arrayElement(await loggedIn.getProducts());
      await startCheckoutWith([picked], loggedIn, cartPage);

      for (const { description, customer } of invalidCustomerCases()) {
        await test.step(description, async () => {
          await checkoutInfoPage.goto();
          await checkoutInfoPage.fillInfo(customer);
          await checkoutInfoPage.continue();

          // Wait until the site has answered: an error banner, or the next checkout page.
          await expect(checkoutInfoPage.errorMessage.or(checkoutOverviewPage.finishButton)).toBeVisible();
          expect.soft(await checkoutInfoPage.errorMessage.isVisible(), `${description} should be rejected`).toBe(true);
        });
      }
    },
  );
});
