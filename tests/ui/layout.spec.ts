import { test, expect } from '../fixtures/ui';
import { HomePage } from '../pages/homePage';

test.describe('UI - responsive layout', () => {
  test.use({ viewport: { width: 375, height: 667 } });

  test('TC_UI_15 home page fits a phone screen', async ({ api, page }) => {
    const job = await api.createJob();
    const home = new HomePage(page);
    await home.goto();
    await home.search(job.title);
    await expect.soft(home.searchInput).toBeVisible();
    await expect.soft(home.jobCard(job.title)).toBeVisible();
    expect.soft(await home.hasHorizontalScroll(), 'horizontal scrolling').toBe(false);
  });
});
