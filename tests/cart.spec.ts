import { faker } from '@faker-js/faker';
import { test, expect } from '../src/fixtures/test';
import { priority } from '../src/utils/priority';

test.describe('Cart', () => {
  test(
    'TC-CART-01: added product appears in the cart',
    { tag: ['@smoke', '@regression'], annotation: priority('High') },
    async ({ loggedIn, cartPage }) => {
      const picked = faker.helpers.arrayElement(await loggedIn.getProducts());

      await loggedIn.addToCart(picked.name);
      await expect(loggedIn.header).toHaveCartCount(1);

      await loggedIn.header.goToCart();
      await expect(cartPage.cartItems).toHaveCount(1);
      expect(await cartPage.getItems()).toEqual([picked]);
    },
  );

  test(
    'TC-CART-02: cart shows exactly the selected products with their prices',
    { tag: '@regression', annotation: priority('Medium') },
    async ({ loggedIn, cartPage }) => {
      const products = await loggedIn.getProducts();
      const picked = faker.helpers.arrayElements(products, { min: 2, max: products.length });
      for (const product of picked) {
        await loggedIn.addToCart(product.name);
      }

      await loggedIn.header.goToCart();
      await expect(cartPage.cartItems).toHaveCount(picked.length);
      expect(await cartPage.getItems()).toHaveSameProducts(picked);
    },
  );

  test(
    'TC-CART-03: removing one product keeps the others',
    { tag: '@regression', annotation: priority('Medium') },
    async ({ loggedIn, cartPage }) => {
      const products = await loggedIn.getProducts();
      const picked = faker.helpers.arrayElements(products, { min: 2, max: products.length });
      for (const product of picked) {
        await loggedIn.addToCart(product.name);
      }
      const removed = faker.helpers.arrayElement(picked);
      const kept = picked.filter((p) => p !== removed);

      await loggedIn.header.goToCart();
      await cartPage.removeItem(removed.name);

      await expect(cartPage.cartItems).toHaveCount(kept.length);
      await expect.soft(cartPage.header).toHaveCartCount(kept.length);
      expect(await cartPage.getItems()).toHaveSameProducts(kept);
    },
  );

  test(
    'TC-CART-04: removing from the product list empties the cart',
    { tag: '@regression', annotation: priority('Medium') },
    async ({ loggedIn, cartPage }) => {
      const picked = faker.helpers.arrayElement(await loggedIn.getProducts());
      await loggedIn.addToCart(picked.name);
      await expect(loggedIn.header).toHaveCartCount(1);

      await loggedIn.removeFromCart(picked.name);
      await expect(loggedIn.header).toHaveCartCount(0);

      await loggedIn.header.goToCart();
      await expect(cartPage.cartItems).toHaveCount(0);
    },
  );

  test(
    'TC-CART-05: cart keeps its contents while navigating',
    { tag: '@regression', annotation: priority('Medium') },
    async ({ loggedIn, productDetailsPage, cartPage }) => {
      const [fromList, fromDetails] = faker.helpers.arrayElements(await loggedIn.getProducts(), 2);

      await test.step('add one product from the list and one from its details page', async () => {
        await loggedIn.addToCart(fromList.name);
        await loggedIn.openProduct(fromDetails.name);
        await productDetailsPage.addToCart();
      });

      await test.step('cart has both products', async () => {
        await productDetailsPage.header.goToCart();
        await expect(cartPage.cartItems).toHaveCount(2);
      });

      await test.step('continue shopping and come back: still both products', async () => {
        await cartPage.continueShopping();
        await expect(loggedIn.header).toHaveCartCount(2);
        await loggedIn.header.goToCart();
        await expect(cartPage.cartItems).toHaveCount(2);
        expect(await cartPage.getItems()).toHaveSameProducts([fromList, fromDetails]);
      });
    },
  );

  test(
    'TC-CART-06: empty cart shows no items and leads back to the products',
    { tag: '@regression', annotation: priority('Low') },
    async ({ loggedIn, cartPage, page }) => {
      await loggedIn.header.goToCart();

      await expect(page).toBeOn(cartPage);
      await expect(cartPage.continueShoppingButton).toBeVisible();
      await expect.soft(cartPage.cartItems).toHaveCount(0);
      await expect.soft(cartPage.header).toHaveCartCount(0);

      await cartPage.continueShopping();
      await expect(page).toBeOn(loggedIn);
    },
  );
});
