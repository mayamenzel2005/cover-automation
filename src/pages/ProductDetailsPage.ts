import type { Locator, Page } from '@playwright/test';
import type { Product } from '../types';
import { parsePrice } from '../utils/price';
import { BasePage } from './BasePage';
import { HeaderComponent } from './components/HeaderComponent';

/**
 * The details page of a single product.
 * Reach it by clicking a product (InventoryPage.openProduct); the URL needs a product id.
 */
export class ProductDetailsPage extends BasePage {
  readonly path = '/inventory-item.html';

  readonly header: HeaderComponent;
  readonly productName: Locator;
  readonly productDescription: Locator;
  readonly productPrice: Locator;
  readonly addToCartButton: Locator;
  readonly removeButton: Locator;
  readonly backToProductsButton: Locator;

  constructor(page: Page) {
    super(page);
    this.header = new HeaderComponent(page);
    this.productName = page.getByTestId('inventory-item-name');
    this.productDescription = page.getByTestId('inventory-item-desc');
    this.productPrice = page.getByTestId('inventory-item-price');
    this.addToCartButton = page.getByTestId('add-to-cart');
    this.removeButton = page.getByTestId('remove');
    this.backToProductsButton = page.getByTestId('back-to-products');
  }

  /** Name, price and description of the product shown. */
  async getProduct(): Promise<Product> {
    // Only this page has the "Back to products" button: wait for it so we never
    // read the product list that is still on screen right after a click.
    await this.backToProductsButton.waitFor();
    return {
      name: await this.productName.innerText(),
      price: parsePrice(await this.productPrice.innerText()),
      description: await this.productDescription.innerText(),
    };
  }

  async addToCart(): Promise<void> {
    await this.addToCartButton.click();
  }

  async removeFromCart(): Promise<void> {
    await this.removeButton.click();
  }

  async backToProducts(): Promise<void> {
    await this.backToProductsButton.click();
  }
}
