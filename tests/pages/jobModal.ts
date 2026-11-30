import type { Locator, Page } from '@playwright/test';

export class JobModal {
  readonly root: Locator;
  readonly title: Locator;
  readonly closeButton: Locator;
  readonly applyButton: Locator;
  readonly coverLetter: Locator;
  readonly loginPrompt: Locator;

  constructor(private readonly page: Page) {
    this.root = page.locator('#jobModal');
    this.title = this.root.getByRole('heading', { level: 2 });
    this.closeButton = this.root.getByRole('button', { name: 'Close' });
    this.applyButton = this.root.getByRole('button', { name: 'Apply Now' });
    this.coverLetter = this.root.getByLabel('Cover Letter (optional)');
    this.loginPrompt = this.root.getByRole('link', { name: 'Login as a job seeker' });
  }

  async apply(coverLetter?: string): Promise<void> {
    if (coverLetter) await this.coverLetter.fill(coverLetter);
    await this.applyButton.click();
  }

  async closeWithEscape(): Promise<void> { await this.page.keyboard.press('Escape'); }
}