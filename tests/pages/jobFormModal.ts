import type { Locator, Page } from '@playwright/test';
import type { NewJob } from '../fixtures/data';

export class JobFormModal {
  readonly root: Locator;
  readonly titleInput: Locator;
  readonly companyInput: Locator;
  readonly locationInput: Locator;
  readonly typeSelect: Locator;
  readonly categoryInput: Locator;
  readonly salaryMinInput: Locator;
  readonly salaryMaxInput: Locator;
  readonly descriptionInput: Locator;
  readonly requirementsInput: Locator;
  readonly statusSelect: Locator;
  readonly submitButton: Locator;

  constructor(page: Page) {
    this.root = page.locator('#jobModal');
    this.titleInput = this.root.getByLabel('Job Title');
    this.companyInput = this.root.getByLabel('Company');
    this.locationInput = this.root.getByLabel('Location');
    this.typeSelect = this.root.getByLabel('Job Type');
    this.categoryInput = this.root.getByLabel('Category');
    this.salaryMinInput = this.root.getByLabel('Salary Min (NPR)');
    this.salaryMaxInput = this.root.getByLabel('Salary Max (NPR)');
    this.descriptionInput = this.root.getByLabel('Description');
    this.requirementsInput = this.root.getByLabel('Requirements');
    this.statusSelect = this.root.getByLabel('Status');
    this.submitButton = this.root.getByRole('button', { name: /^(Post Job|Save Changes)$/ });
  }

  async fill(job: Partial<NewJob>): Promise<void> {
    if (job.title !== undefined) await this.titleInput.fill(job.title);
    if (job.company !== undefined) await this.companyInput.fill(job.company);
    if (job.location !== undefined) await this.locationInput.fill(job.location);
    if (job.job_type !== undefined) await this.typeSelect.selectOption(job.job_type);
    if (job.category !== undefined) await this.categoryInput.fill(job.category);
    if (job.salary_min !== undefined) await this.salaryMinInput.fill(String(job.salary_min));
    if (job.salary_max !== undefined) await this.salaryMaxInput.fill(String(job.salary_max));
    if (job.description !== undefined) await this.descriptionInput.fill(job.description);
    if (job.requirements !== undefined) await this.requirementsInput.fill(job.requirements);
    if (job.status !== undefined) await this.statusSelect.selectOption(job.status);
  }

  async submit(): Promise<void> { await this.submitButton.click(); }
}