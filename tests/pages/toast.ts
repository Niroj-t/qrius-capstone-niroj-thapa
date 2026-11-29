import type { Locator, Page } from '@playwright/test';

export class Toast {
  readonly success: Locator;
  readonly error: Locator;
  constructor(page: Page) {
    this.success = page.locator('#toast.success.show');
    this.error = page.locator('#toast.error.show');
  }
}