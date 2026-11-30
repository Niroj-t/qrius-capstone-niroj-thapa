import { test, expect } from '../fixtures/ui';
import { axeViolations } from '../fixtures/axe';
import { uniqueId } from '../fixtures/data';
import { TEST_PREFIX } from '../fixtures/env';
import { HomePage } from '../pages/homePage';
import { LoginPage } from '../pages/loginPage';
import { RegisterPage } from '../pages/registerPage';
import { JobModal } from '../pages/jobModal';

const FORM_RULES = ['label', 'select-name', 'aria-input-field-name'];

test.describe('Accessibility - visual and semantic checks', () => {
  test(
    'TC_A11Y_01 text on the home page meets the WCAG AA colour contrast ratio',
    {
      annotation: {
        type: 'bug',
        description: 'BUG-11: Sign Up, Search buttons and statistics labels have low contrast',
      },
    },
    async ({ page }) => {
      const home = new HomePage(page);
      await home.goto();
      await expect(home.jobCards.first()).toBeVisible();

      expect(await axeViolations(page, ['color-contrast']), 'colour contrast violations').toEqual([]);
    },
  );

  test('TC_A11Y_02 form fields on the home, login and register pages have accessible names', async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();
    await expect(home.jobCards.first()).toBeVisible();
    expect.soft(await axeViolations(page, FORM_RULES), 'home page').toEqual([]);

    await new LoginPage(page).open();
    expect.soft(await axeViolations(page, FORM_RULES), 'login page').toEqual([]);

    await new RegisterPage(page).open();
    expect.soft(await axeViolations(page, FORM_RULES), 'register page').toEqual([]);
  });

  test(
    'TC_A11Y_03 the image in the job details modal has alternative text',
    { annotation: { type: 'bug', description: 'BUG-12: Job details image has no alt attribute' } },
    async ({ api, page }) => {
      const job = await api.createJob({ title: `${TEST_PREFIX}Alt ${uniqueId()}` });
      const home = new HomePage(page);
      await home.goto();
      await home.search(job.title);
      await home.openJob(job.title);
      await expect(new JobModal(page).title).toHaveText(job.title);

      expect(await axeViolations(page, ['image-alt'], '#modalContent'), 'image-alt violations').toEqual([]);
    },
  );

  test(
    'TC_A11Y_04 the application deadline text meets the WCAG AA colour contrast ratio',
    { annotation: { type: 'bug', description: 'BUG-13: Deadline text in the job modal has low contrast' } },
    async ({ api, page }) => {
      const job = await api.createJob({ title: `${TEST_PREFIX}Deadline ${uniqueId()}`, deadline: '2027-12-31' });
      const home = new HomePage(page);
      await home.goto();
      await home.search(job.title);
      await home.openJob(job.title);
      await expect(new JobModal(page).title).toHaveText(job.title);

      expect(await axeViolations(page, ['color-contrast'], '.low-contrast-text'), 'deadline contrast').toEqual([]);
    },
  );

  test(
    'TC_A11Y_05 headings in the job details modal do not skip levels',
    { annotation: { type: 'bug', description: 'BUG-14: Modal jumps from h2 to h4 headings' } },
    async ({ api, page }) => {
      const job = await api.createJob({ title: `${TEST_PREFIX}Headings ${uniqueId()}` });
      const home = new HomePage(page);
      await home.goto();
      await home.search(job.title);
      await home.openJob(job.title);
      await expect(new JobModal(page).title).toHaveText(job.title);

      expect(await axeViolations(page, ['heading-order'], '#modalContent'), 'heading-order violations').toEqual([]);
    },
  );
});
