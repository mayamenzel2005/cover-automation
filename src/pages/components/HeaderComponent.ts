import type { Locator, Page } from '@playwright/test';

/**
 * The header shown on every page after login: burger menu and cart icon.
 * Pages that have a header include it as `this.header`.
 */
export class HeaderComponent {
  // The `open-menu` / `close-menu` test ids sit on icon images that the real
  // button covers, so the menu buttons are located by role instead.
  readonly openMenuButton: Locator;
  readonly closeMenuButton: Locator;
  readonly allItemsLink: Locator;
  readonly aboutLink: Locator;
  readonly logoutLink: Locator;
  readonly resetAppStateLink: Locator;
  readonly cartLink: Locator;
  /** Number of items in the cart. Hidden when the cart is empty. */
  readonly cartBadge: Locator;

  constructor(readonly page: Page) {
    this.openMenuButton = page.getByRole('button', { name: 'Open Menu' });
    this.closeMenuButton = page.getByRole('button', { name: 'Close Menu' });
    this.allItemsLink = page.getByTestId('inventory-sidebar-link');
    this.aboutLink = page.getByTestId('about-sidebar-link');
    this.logoutLink = page.getByTestId('logout-sidebar-link');
    this.resetAppStateLink = page.getByTestId('reset-sidebar-link');
    this.cartLink = page.getByTestId('shopping-cart-link');
    this.cartBadge = page.getByTestId('shopping-cart-badge');
  }

  async openMenu(): Promise<void> {
    await this.openMenuButton.click();
  }

  async closeMenu(): Promise<void> {
    await this.closeMenuButton.click();
  }

  /** Opens the menu and logs out. */
  async logout(): Promise<void> {
    await this.openMenu();
    await this.logoutLink.click();
  }

  /** Opens the menu and clears the cart and all app state. Leaves the menu open. */
  async resetAppState(): Promise<void> {
    await this.openMenu();
    await this.resetAppStateLink.click();
  }

  /** Opens the menu and goes to the product list. */
  async goToAllItems(): Promise<void> {
    await this.openMenu();
    await this.allItemsLink.click();
  }

  async goToCart(): Promise<void> {
    await this.cartLink.click();
  }
}
