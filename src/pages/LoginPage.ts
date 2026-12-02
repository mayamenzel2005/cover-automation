import type { Locator, Page } from '@playwright/test';
import type { User } from '../types';
import { BasePage } from './BasePage';

/** The sauce_demo login screen. */
export class LoginPage extends BasePage {
  readonly path = '/';

  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  /** Error banner shown after a failed login. */
  readonly errorMessage: Locator;
  /** The "X" button that closes the error banner. */
  readonly errorCloseButton: Locator;

  constructor(page: Page) {
    super(page);
    this.usernameInput = page.getByTestId('username');
    this.passwordInput = page.getByTestId('password');
    this.loginButton = page.getByTestId('login-button');
    this.errorMessage = page.getByTestId('error');
    this.errorCloseButton = page.getByTestId('error-button');
  }

  /**
   * Fills in the credentials and submits.
   * Pass empty strings to test the "required field" errors.
   */
  async login(user: User): Promise<void> {
    await this.usernameInput.fill(user.username);
    await this.passwordInput.fill(user.password);
    await this.loginButton.click();
  }

  /** Closes the error banner. */
  async dismissError(): Promise<void> {
    await this.errorCloseButton.click();
  }
}
