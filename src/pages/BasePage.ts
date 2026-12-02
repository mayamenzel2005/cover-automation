import type { Page } from '@playwright/test';

/**
 * Shared base for all page objects.
 * Each page declares its own URL path, relative to BASE_URL.
 */
export abstract class BasePage {
  /** Path of this page relative to BASE_URL, e.g. "/cart.html". */
  abstract readonly path: string;

  constructor(readonly page: Page) {}

  /** Opens this page directly by its URL. */
  async goto(): Promise<void> {
    await this.page.goto(this.path);
  }
}
