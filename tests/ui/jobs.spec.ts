import { test, expect } from '../fixtures/ui';
import { makeJob, uniqueId } from '../fixtures/data';
import { TEST_PREFIX } from '../fixtures/env';
import { HomePage } from '../pages/homePage';
import { JobModal } from '../pages/jobModal';

test.describe('UI - job board', () => {
  test('TC_UI_05 search by keyword finds the job and unknown words show the empty state', async ({ api, page }) => {
    const job = await api.createJob();
    const home = new HomePage(page);
    await home.goto();
    await home.search(job.title);
    await expect.soft(home.jobCard(job.title)).toBeVisible();
    await home.search(`${job.title}_nothing_matches`);
    await expect.soft(home.emptyState).toBeVisible();
  });

  test('TC_UI_06 search with the Enter key works', async ({ api, page }) => {
    test.info().annotations.push({ type: 'issue', description: 'Enter key does not trigger search' });
    const job = await api.createJob();
    const home = new HomePage(page);
    await home.goto();
    await home.searchWithEnter(job.title);
    await expect(home.jobTitles).toHaveCount(1);
    await expect(home.jobCard(job.title)).toBeVisible();
  });

  test('TC_UI_07 category filter narrows the list', async ({ api, page }) => {
    const job = await api.createJob(makeJob({ category: 'DevOps' }));
    const home = new HomePage(page);
    await home.goto();
    await home.filterBy({ category: 'DevOps' });
    await home.search(job.title);
    await expect.soft(home.jobCard(job.title), 'shown under its own category').toBeVisible();
    await home.filterBy({ category: 'Marketing' });
    await expect.soft(home.jobCard(job.title), 'hidden under another category').toHaveCount(0);
    await expect.soft(home.emptyState).toBeVisible();
  });

  test('TC_UI_08 job details open in a modal and close again', async ({ api, page }) => {
    const job = await api.createJob();
    const home = new HomePage(page);
    const modal = new JobModal(page);
    await home.goto();
    await home.search(job.title);
    await home.openJob(job.title);
    await expect.soft(modal.title).toContainText(job.title);
    await modal.closeButton.click();
    await expect.soft(modal.root).toBeHidden();
  });

  test('TC_UI_09 pagination shows five jobs per page', async ({ api, page }) => {
    const token = uniqueId();
    for (let i = 0; i < 6; i += 1) {
      await api.createJob(makeJob({ title: `${TEST_PREFIX}${token}_page_${i}` }));
    }
    const home = new HomePage(page);
    await home.goto();
    await home.search(token);
    await expect.soft(home.jobCards).toHaveCount(5);
    await home.nextButton.click();
    await expect.soft(home.jobCards).toHaveCount(1);
    await home.prevButton.click();
    await expect.soft(home.jobCards).toHaveCount(5);
  });
});