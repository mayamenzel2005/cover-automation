import type { Locator, Page } from '@playwright/test';
import type { Product, SortOption } from '../types';
import { BasePage } from './BasePage';
import { HeaderComponent } from './components/HeaderComponent';
import { readProducts } from './components/readProducts';

/** Loose label patterns, so the dropdown wording can change slightly without breaking tests. */
const SORT_LABEL_PATTERNS = {
  field: { name: /name/i, price: /price/i },
  direction: { asc: /a\s*to\s*z|low\s*to\s*high/i, desc: /z\s*to\s*a|high\s*to\s*low/i },
} as const;

/** The product list shown after login. */
export class InventoryPage extends BasePage {
  readonly path = '/inventory.html';

  readonly header: HeaderComponent;
  readonly sortDropdown: Locator;
  /** All product cards, in the order shown on the page. */
  readonly productCards: Locator;

  constructor(page: Page) {
    super(page);
    this.header = new HeaderComponent(page);
    this.sortDropdown = page.getByTestId('product-sort-container');
    this.productCards = page.getByTestId('inventory-item');
  }

  /** The card of the product with exactly this name. */
  productCard(name: string): Locator {
    return this.productCards.filter({ has: this.page.getByText(name, { exact: true }) });
  }

  async addToCart(name: string): Promise<void> {
    await this.productCard(name).getByRole('button', { name: /add to cart/i }).click();
  }

  async removeFromCart(name: string): Promise<void> {
    await this.productCard(name).getByRole('button', { name: /remove/i }).click();
  }

  /** Opens the product details page by clicking the product name. */
  async openProduct(name: string): Promise<void> {
    await this.productCard(name).getByTestId('inventory-item-name').click();
  }

  /**
   * Sorts the list. Finds the matching dropdown option by its label at runtime,
   * so the test does not depend on option codes or their order.
   */
  async sortBy(option: SortOption): Promise<void> {
    const labels = await this.sortDropdown.getByRole('option').allTextContents();
    const fieldPattern = SORT_LABEL_PATTERNS.field[option.field];
    const directionPattern = SORT_LABEL_PATTERNS.direction[option.direction];
    const label = labels.find((l) => fieldPattern.test(l) && directionPattern.test(l));
    if (!label) {
      throw new Error(
        `No sort option for ${option.field} ${option.direction}. Available: ${labels.join(', ')}`,
      );
    }
    await this.sortDropdown.selectOption({ label });
  }

  /** Name, price and description of every product, in page order. */
  async getProducts(): Promise<Product[]> {
    await this.productCards.first().waitFor();
    return readProducts(this.productCards);
  }

  /** Product names in page order. */
  async getProductNames(): Promise<string[]> {
    return (await this.getProducts()).map((p) => p.name);
  }

  /** Product prices in page order. */
  async getProductPrices(): Promise<number[]> {
    return (await this.getProducts()).map((p) => p.price);
  }
}
