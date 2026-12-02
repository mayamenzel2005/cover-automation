import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { HeaderComponent } from './components/HeaderComponent';

/** Order confirmation page shown after Finish. */
export class CheckoutCompletePage extends BasePage {
  readonly path = '/checkout-complete.html';

  readonly header: HeaderComponent;
  readonly completeHeader: Locator;
  readonly completeText: Locator;
  readonly backHomeButton: Locator;

  constructor(page: Page) {
    super(page);
    this.header = new HeaderComponent(page);
    this.completeHeader = page.getByTestId('complete-header');
    this.completeText = page.getByTestId('complete-text');
    this.backHomeButton = page.getByTestId('back-to-products');
  }

  /** Returns to the product list. */
  async backHome(): Promise<void> {
    await this.backHomeButton.click();
  }
}
