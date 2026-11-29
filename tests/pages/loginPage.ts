import type { Locator, Page } from '@playwright/test';
import { NavBar } from './navBar';

export class LoginPage {
  readonly heading: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Welcome Back' });
    this.emailInput = page.getByLabel('Email');
    this.passwordInput = page.getByLabel('Password');
    this.submitButton = page.getByRole('button', { name: 'Login', exact: true });
  }

  async open(): Promise<void> {
    await this.page.goto('/');
    await new NavBar(this.page).loginLink.click();
    await this.heading.waitFor();
  }

  async login(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
  }

  emailIsInvalid(): Promise<boolean> {
    return this.emailInput.evaluate((el) => !(el as HTMLInputElement).validity.valid);
  }
}