import { test, expect } from '../fixtures/ui';
import { HomePage } from '../pages/homePage';

test.describe('UI - responsive layout', () => {
  test.use({ viewport: { width: 375, height: 667 } });

  test('TC_UI_15 home page fits a phone screen', async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();
    await expect.soft(home.searchInput).toBeVisible();
    await expect.soft(home.jobCards.first()).toBeVisible();
    expect.soft(await home.hasHorizontalScroll(), 'horizontal scrolling').toBe(false);
  });
});