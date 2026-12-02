import type { Locator, Page } from '@playwright/test';
import type { Product } from '../types';
import { BasePage } from './BasePage';
import { HeaderComponent } from './components/HeaderComponent';
import { readProducts } from './components/readProducts';

/** The shopping cart. */
export class CartPage extends BasePage {
  readonly path = '/cart.html';

  readonly header: HeaderComponent;
  /** All items in the cart, in the order shown. */
  readonly cartItems: Locator;
  readonly continueShoppingButton: Locator;
  readonly checkoutButton: Locator;

  constructor(page: Page) {
    super(page);
    this.header = new HeaderComponent(page);
    this.cartItems = page.getByTestId('inventory-item');
    this.continueShoppingButton = page.getByTestId('continue-shopping');
    this.checkoutButton = page.getByTestId('checkout');
  }

  /** The cart row of the product with exactly this name. */
  cartItem(name: string): Locator {
    return this.cartItems.filter({ has: this.page.getByText(name, { exact: true }) });
  }

  async removeItem(name: string): Promise<void> {
    await this.cartItem(name).getByRole('button', { name: /remove/i }).click();
  }

  /**
   * Name, price and description of every item in the cart.
   * Returns an empty list for an empty cart (does not wait for items).
   */
  async getItems(): Promise<Product[]> {
    return readProducts(this.cartItems);
  }

  /** Names of the items in the cart, in the order shown. */
  async getItemNames(): Promise<string[]> {
    return (await this.getItems()).map((item) => item.name);
  }

  async continueShopping(): Promise<void> {
    await this.continueShoppingButton.click();
  }

  async checkout(): Promise<void> {
    await this.checkoutButton.click();
  }
}
