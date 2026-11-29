import type { Locator, Page } from '@playwright/test';
import type { NewUser } from '../fixtures/data';
import { NavBar } from './navBar';

export class RegisterPage {
  readonly heading: Locator;
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly roleSelect: Locator;
  readonly phoneInput: Locator;
  readonly companyInput: Locator;
  readonly submitButton: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Create Account' });
    this.nameInput = page.getByLabel('Full Name');
    this.emailInput = page.getByLabel('Email');
    this.passwordInput = page.getByLabel('Password');
    this.roleSelect = page.getByLabel('I am a');
    this.phoneInput = page.getByLabel('Phone');
    this.companyInput = page.getByLabel('Company');
    this.submitButton = page.getByRole('button', { name: 'Sign Up', exact: true });
  }

  async open(): Promise<void> {
    await this.page.goto('/');
    await new NavBar(this.page).signUpLink.click();
    await this.heading.waitFor();
  }

  async register(user: NewUser): Promise<void> {
    await this.nameInput.fill(user.full_name);
    await this.emailInput.fill(user.email);
    await this.passwordInput.fill(user.password);
    await this.roleSelect.selectOption(user.role);
    if (user.phone) await this.phoneInput.fill(user.phone);
    if (user.role === 'employer' && user.company) await this.companyInput.fill(user.company);
    await this.submitButton.click();
  }
}