import type { Locator, Page } from '@playwright/test';
import type { OrderSummary, Product } from '../types';
import { parsePrice } from '../utils/price';
import { BasePage } from './BasePage';
import { HeaderComponent } from './components/HeaderComponent';
import { readProducts } from './components/readProducts';

/** Checkout step two: order overview with items and totals. */
export class CheckoutOverviewPage extends BasePage {
  readonly path = '/checkout-step-two.html';

  readonly header: HeaderComponent;
  /** Items in the order, in the order shown. */
  readonly orderItems: Locator;
  readonly subtotalLabel: Locator;
  readonly taxLabel: Locator;
  readonly totalLabel: Locator;
  readonly finishButton: Locator;
  readonly cancelButton: Locator;

  constructor(page: Page) {
    super(page);
    this.header = new HeaderComponent(page);
    this.orderItems = page.getByTestId('inventory-item');
    this.subtotalLabel = page.getByTestId('subtotal-label');
    this.taxLabel = page.getByTestId('tax-label');
    this.totalLabel = page.getByTestId('total-label');
    this.finishButton = page.getByTestId('finish');
    this.cancelButton = page.getByTestId('cancel');
  }

  /** Name, price and description of every item in the order. Empty list if there are none. */
  async getItems(): Promise<Product[]> {
    return readProducts(this.orderItems);
  }

  /** Subtotal, tax and total as numbers, read from the summary labels. */
  async getSummary(): Promise<OrderSummary> {
    return {
      subtotal: parsePrice(await this.subtotalLabel.innerText()),
      tax: parsePrice(await this.taxLabel.innerText()),
      total: parsePrice(await this.totalLabel.innerText()),
    };
  }

  async finish(): Promise<void> {
    await this.finishButton.click();
  }

  async cancel(): Promise<void> {
    await this.cancelButton.click();
  }
}
