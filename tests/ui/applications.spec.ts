import { test, expect } from '../fixtures/ui';
import { HomePage } from '../pages/homePage';
import { JobModal } from '../pages/jobModal';
import { DashboardPage } from '../pages/dashboardPage';
import { Toast } from '../pages/toast';

test.describe('UI - applying for jobs', () => {
  test('TC_UI_10 visitor is asked to log in before applying', async ({ api, page }) => {
    const job = await api.createJob();
    const home = new HomePage(page);
    const modal = new JobModal(page);
    await home.goto();
    await home.search(job.title);
    await home.openJob(job.title);
    await expect.soft(modal.loginPrompt).toBeVisible();
    await expect.soft(modal.applyButton).toBeHidden();
  });

  test('TC_UI_11 job seeker applies and sees the application on the dashboard', async ({ api, page, signIn }) => {
    const job = await api.createJob();
    await signIn('jobseeker');
    const home = new HomePage(page);
    const modal = new JobModal(page);
    const dashboard = new DashboardPage(page);
    await home.goto();
    await home.search(job.title);
    await home.openJob(job.title);
    await modal.apply('I would like to join.');
    await expect.soft(new Toast(page).success).toBeVisible();
    await dashboard.open();
    await expect.soft(dashboard.applicationRow(job.title)).toBeVisible();
    await expect.soft(dashboard.applicationRow(job.title)).toContainText(/pending/i);
  });
});