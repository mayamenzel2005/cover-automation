import { faker } from '@faker-js/faker';
import { test, expect } from '../src/fixtures/test';
import { priority } from '../src/utils/priority';

const byNameAsc = (a: string, b: string): number => a.localeCompare(b);
const byNumberAsc = (a: number, b: number): number => a - b;

test.describe('Products', () => {
  test(
    'TC-PROD-01: catalog shows every product with name, description, price and image',
    { tag: ['@smoke', '@regression'], annotation: priority('High') },
    async ({ loggedIn }) => {
      const products = await loggedIn.getProducts();
      expect(products.length).toBeGreaterThan(0);

      for (const product of products) {
        expect.soft(product.name, 'product name').not.toBe('');
        expect.soft(product.description, `description of ${product.name}`).not.toBe('');
        expect.soft(product.price, `price of ${product.name}`).toBeGreaterThan(0);
      }
      await expect.soft(loggedIn.productCards.getByRole('img')).toHaveCount(products.length);
    },
  );

  test(
    'TC-PROD-02: sort by name, A to Z and Z to A',
    { tag: '@regression', annotation: priority('Medium') },
    async ({ loggedIn }) => {
      const names = await loggedIn.getProductNames();

      await test.step('Z to A', async () => {
        await loggedIn.sortBy({ field: 'name', direction: 'desc' });
        expect(await loggedIn.getProductNames()).toEqual([...names].sort(byNameAsc).reverse());
      });

      await test.step('A to Z', async () => {
        await loggedIn.sortBy({ field: 'name', direction: 'asc' });
        expect(await loggedIn.getProductNames()).toEqual([...names].sort(byNameAsc));
      });
    },
  );

  test(
    'TC-PROD-03: sort by price, low to high and high to low',
    { tag: '@regression', annotation: priority('Medium') },
    async ({ loggedIn }) => {
      const prices = await loggedIn.getProductPrices();

      await test.step('low to high', async () => {
        await loggedIn.sortBy({ field: 'price', direction: 'asc' });
        expect(await loggedIn.getProductPrices()).toEqual([...prices].sort(byNumberAsc));
      });

      await test.step('high to low', async () => {
        await loggedIn.sortBy({ field: 'price', direction: 'desc' });
        expect(await loggedIn.getProductPrices()).toEqual([...prices].sort(byNumberAsc).reverse());
      });
    },
  );

  test(
    'TC-PROD-04: product details page matches the clicked product',
    { tag: ['@smoke', '@regression'], annotation: priority('High') },
    async ({ loggedIn, productDetailsPage, page }) => {
      const picked = faker.helpers.arrayElement(await loggedIn.getProducts());

      await loggedIn.openProduct(picked.name);
      await expect(page).toBeOn(productDetailsPage);
      expect(await productDetailsPage.getProduct()).toEqual(picked);

      await productDetailsPage.backToProducts();
      await expect(page).toBeOn(loggedIn);
    },
  );

  test(
    'TC-PROD-05: add and remove a product from its details page',
    { tag: '@regression', annotation: priority('Medium') },
    async ({ loggedIn, productDetailsPage }) => {
      const picked = faker.helpers.arrayElement(await loggedIn.getProducts());
      await loggedIn.openProduct(picked.name);

      await productDetailsPage.addToCart();
      await expect(productDetailsPage.removeButton).toBeVisible();
      await expect(productDetailsPage.header).toHaveCartCount(1);

      await productDetailsPage.removeFromCart();
      await expect(productDetailsPage.addToCartButton).toBeVisible();
      await expect(productDetailsPage.header).toHaveCartCount(0);
    },
  );

  test(
    'TC-PROD-06: several products can be selected at the same time',
    { tag: '@regression', annotation: priority('Medium') },
    async ({ loggedIn }) => {
      const products = await loggedIn.getProducts();
      const picked = faker.helpers.arrayElements(products, { min: 2, max: products.length });
      const notPicked = products.filter((p) => !picked.includes(p));

      for (const product of picked) {
        await loggedIn.addToCart(product.name);
      }

      await expect(loggedIn.header).toHaveCartCount(picked.length);
      for (const product of picked) {
        const card = loggedIn.productCard(product.name);
        await expect.soft(card.getByRole('button', { name: /remove/i })).toBeVisible();
      }
      for (const product of notPicked) {
        const card = loggedIn.productCard(product.name);
        await expect.soft(card.getByRole('button', { name: /add to cart/i })).toBeVisible();
      }
    },
  );
});
