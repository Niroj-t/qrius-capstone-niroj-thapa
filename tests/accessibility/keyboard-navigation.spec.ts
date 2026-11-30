import { test, expect } from '../fixtures/ui';
import { uniqueId } from '../fixtures/data';
import { TEST_PREFIX } from '../fixtures/env';
import { HomePage } from '../pages/homePage';
import { LoginPage } from '../pages/loginPage';
import { JobModal } from '../pages/jobModal';
import { NavBar } from '../pages/navBar';

test.describe('Accessibility - keyboard navigation', () => {
  test('TC_A11Y_06 a user can log in using only the keyboard', async ({ api, page }) => {
    const seeker = await api.registerUser('jobseeker');
    const login = new LoginPage(page);
    await login.open();

    await login.emailInput.focus();
    await page.keyboard.type(seeker.email);
    await page.keyboard.press('Tab');
    await expect(login.passwordInput).toBeFocused();
    await page.keyboard.type(seeker.password);
    await page.keyboard.press('Enter');

    await expect(new NavBar(page).userLabel).toContainText(`${seeker.full_name} (jobseeker)`);
  });

  test(
    'TC_A11Y_07 a job card can be opened with Enter and closed with Escape',
    { annotation: { type: 'bug', description: 'BUG-15: Job cards cannot be opened with the keyboard' } },
    async ({ api, page }) => {
      const job = await api.createJob({ title: `${TEST_PREFIX}Keyboard ${uniqueId()}` });
      const home = new HomePage(page);
      await home.goto();
      await home.search(job.title);
      const card = home.jobCard(job.title);
      const modal = new JobModal(page);

      await expect(card).toHaveAttribute('role', 'button');
      await card.focus();
      await expect(card).toBeFocused();
      await card.press('Enter');

      await expect(modal.root).toBeVisible();
      await expect(modal.title).toHaveText(job.title);
      await modal.closeWithEscape();
      await expect(modal.root).toBeHidden();
    },
  );
});
