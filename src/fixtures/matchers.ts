import { expect as baseExpect, type Page } from '@playwright/test';
import type { BasePage } from '../pages/BasePage';
import type { HeaderComponent } from '../pages/components/HeaderComponent';
import type { Product } from '../types';

type TimeoutOptions = { timeout?: number };

/** "Sauce Labs Backpack ($29.99)": used in failure messages. */
const describeProduct = (p: Product): string => `${p.name} ($${p.price.toFixed(2)})`;
const productKey = (p: Product): string => JSON.stringify([p.name, p.price, p.description ?? '']);

/** Escapes a path so it can be used inside a regular expression. */
const escapeRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Custom matchers for this project. Import `expect` from `src/fixtures/test`
 * (not from @playwright/test) to use them.
 */
export const expect = baseExpect.extend({
  /**
   * The cart badge shows `expected` items; 0 means the badge is not shown at all.
   * Waits and retries like Playwright's own assertions.
   *
   * @example await expect(inventoryPage.header).toHaveCartCount(2);
   */
  async toHaveCartCount(header: HeaderComponent, expected: number, options?: TimeoutOptions) {
    const name = 'toHaveCartCount';
    let pass: boolean;
    try {
      const badge = this.isNot ? baseExpect(header.cartBadge).not : baseExpect(header.cartBadge);
      if (expected === 0) {
        await badge.toBeHidden(options);
      } else {
        await badge.toHaveText(String(expected), options);
      }
      pass = !this.isNot;
    } catch {
      pass = this.isNot;
    }

    const actual = (await header.cartBadge.count()) > 0 ? await header.cartBadge.innerText() : 'no badge';
    return {
      name,
      pass,
      expected,
      actual,
      message: () =>
        this.isNot
          ? `Expected the cart count not to be ${expected}, but it is (badge: ${actual})`
          : `Expected cart count ${expected}, but the badge shows: ${actual}`,
    };
  },

  /**
   * Two product lists hold the same products (name, price and description), in any order.
   *
   * @example expect(await cartPage.getItems()).toHaveSameProducts(picked);
   */
  toHaveSameProducts(received: Product[], expected: Product[]) {
    const name = 'toHaveSameProducts';
    const remaining = new Map<string, Product[]>();
    for (const product of expected) {
      const key = productKey(product);
      remaining.set(key, [...(remaining.get(key) ?? []), product]);
    }

    const unexpected: Product[] = [];
    for (const product of received) {
      const matches = remaining.get(productKey(product));
      if (matches && matches.length > 0) {
        matches.pop();
      } else {
        unexpected.push(product);
      }
    }
    const missing = [...remaining.values()].flat();

    const pass = missing.length === 0 && unexpected.length === 0;
    return {
      name,
      pass,
      expected,
      actual: received,
      message: () => {
        if (pass) {
          return `Expected the product lists to differ, but both hold: ${received.map(describeProduct).join(', ')}`;
        }
        const lines = ['Product lists differ.'];
        if (missing.length) lines.push(`Missing: ${missing.map(describeProduct).join(', ')}`);
        if (unexpected.length) lines.push(`Unexpected: ${unexpected.map(describeProduct).join(', ')}`);
        return lines.join('\n');
      },
    };
  },

  /**
   * The browser is on the given page object's page (its `path`, with any query string).
   * Waits and retries like `toHaveURL`.
   *
   * @example await expect(page).toBeOn(cartPage);
   */
  async toBeOn(page: Page, target: BasePage, options?: TimeoutOptions) {
    const name = 'toBeOn';
    const urlPattern = new RegExp(`${escapeRegExp(target.path)}(\\?.*)?$`);
    let pass: boolean;
    try {
      const url = this.isNot ? baseExpect(page).not : baseExpect(page);
      await url.toHaveURL(urlPattern, options);
      pass = !this.isNot;
    } catch {
      pass = this.isNot;
    }

    const actual = new URL(page.url()).pathname;
    return {
      name,
      pass,
      expected: target.path,
      actual,
      message: () =>
        this.isNot
          ? `Expected not to be on ${target.path}, but the URL is ${actual}`
          : `Expected to be on ${target.path}, but the URL is ${actual}`,
    };
  },
});
