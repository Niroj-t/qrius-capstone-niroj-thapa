import { test, expect } from '../fixtures/ui';
import { makeJob } from '../fixtures/data';
import { DashboardPage } from '../pages/dashboardPage';
import { JobFormModal } from '../pages/jobFormModal';
import { Toast } from '../pages/toast';

test.describe('UI - dashboards', () => {
  test.describe.configure({ retries: 2 });

  test('TC_UI_12 employer posts, edits and deletes a job', async ({ page, signIn }) => {
    await signIn('employer');
    const dashboard = new DashboardPage(page);
    const form = new JobFormModal(page);
    const toast = new Toast(page);
    const job = makeJob();
    await page.goto('/');
    await dashboard.open();

    await dashboard.postJobButton.click();
    await form.fill(job);
    await form.submit();
    await expect.soft(toast.success, 'posted').toBeVisible();
    await expect.soft(dashboard.postingRow(job.title)).toBeVisible();

    const newTitle = `${job.title}_edited`;
    await dashboard.editJob(job.title);
    await form.fill({ title: newTitle });
    await form.submit();
    await expect.soft(dashboard.postingRow(newTitle), 'edited').toBeVisible();

    await dashboard.deleteJob(newTitle);
    await expect.soft(dashboard.postingRow(newTitle), 'deleted').toHaveCount(0);
  });

  test('TC_UI_13 job seeker cannot see employer or admin tools', async ({ page, signIn }) => {
    await signIn('jobseeker');
    const dashboard = new DashboardPage(page);
    await page.goto('/');
    await dashboard.open();
    await expect.soft(dashboard.applicationsHeading()).toBeVisible();
    await expect.soft(dashboard.postJobButton).toBeHidden();
    await expect.soft(dashboard.usersHeading()).toBeHidden();
  });

  test('TC_UI_14 admin deactivates and reactivates a user', async ({ api, page, signIn }) => {
    const user = await api.registerUser('jobseeker'); // newest account, so it is on the first page
    await signIn('admin');
    const dashboard = new DashboardPage(page);
    await page.goto('/');
    await dashboard.open();
    await expect.soft(dashboard.userRow(user.email)).toBeVisible();
    await dashboard.deactivateUser(user.email);
    await expect.soft(dashboard.userRow(user.email).getByRole('button', { name: 'Activate' })).toBeVisible();
    await dashboard.activateUser(user.email);
    await expect.soft(dashboard.userRow(user.email).getByRole('button', { name: 'Deactivate' })).toBeVisible();
  });
});