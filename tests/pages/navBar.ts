import type { Locator, Page } from '@playwright/test';

export class NavBar {
  readonly jobsLink: Locator;
  readonly loginLink: Locator;
  readonly signUpLink: Locator;
  readonly dashboardLink: Locator;
  readonly logoutButton: Locator;
  readonly userLabel: Locator;

  constructor(private readonly page: Page) {
    const nav = page.locator('#navLinks');
    this.jobsLink = nav.getByRole('link', { name: 'Jobs' });
    this.loginLink = nav.getByRole('link', { name: 'Login' });
    this.signUpLink = nav.getByRole('link', { name: 'Sign Up' });
    this.dashboardLink = nav.getByRole('link', { name: 'Dashboard' });
    this.logoutButton = nav.getByRole('button', { name: 'Logout' });
    this.userLabel = nav.locator('.nav-user');
  }

  savedSession(): Promise<string | null> {
    return this.page.evaluate(() => window.localStorage.getItem('dhm_session'));
  }
}