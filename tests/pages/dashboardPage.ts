import type { Locator, Page } from '@playwright/test';
import { NavBar } from './navBar';

export class DashboardPage {
  readonly heading: Locator;
  readonly postJobButton: Locator;
  readonly statNumbers: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.locator('.page-title');
    this.postJobButton = page.getByRole('button', { name: '+ Post a Job' });
    this.statNumbers = page.locator('.stat-num');
  }

  async open(): Promise<void> { await new NavBar(this.page).dashboardLink.click(); }

  section(heading: RegExp | string): Locator {
    return this.page.locator('.dash-card').filter({ has: this.page.getByRole('heading', { name: heading }) });
  }

  applicationsHeading(): Locator { return this.page.getByRole('heading', { name: /My Applications/ }); }
  applicationRow(jobTitle: string): Locator {
    return this.section(/My Applications/).locator('tbody tr').filter({ hasText: jobTitle });
  }

  postingRow(title: string): Locator {
    return this.section(/My Job Postings/).locator('tbody tr').filter({ hasText: title });
  }
  async editJob(title: string): Promise<void> {
    await this.postingRow(title).getByRole('button', { name: 'Edit' }).click();
  }
  async deleteJob(title: string): Promise<void> {
    this.page.once('dialog', (dialog) => void dialog.accept());
    await this.postingRow(title).getByRole('button', { name: 'Delete' }).click();
  }

  usersHeading(): Locator { return this.page.getByRole('heading', { name: /^Users/ }); }
  userRow(name: string): Locator {
    return this.section(/^Users/).locator('tbody tr').filter({ hasText: name });
  }
  async deactivateUser(name: string): Promise<void> {
    await this.userRow(name).getByRole('button', { name: 'Deactivate' }).click();
  }
  async activateUser(name: string): Promise<void> {
    await this.userRow(name).getByRole('button', { name: 'Activate' }).click();
  }
}