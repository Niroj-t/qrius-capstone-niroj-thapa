import type { Locator, Page } from '@playwright/test';

export interface JobFilters {
  location?: string;
  type?: string;
  category?: string;
  sort?: string;
}

export class HomePage {
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly jobCards: Locator;
  readonly jobTitles: Locator;
  readonly emptyState: Locator;
  readonly locationFilter: Locator;
  readonly typeFilter: Locator;
  readonly categoryFilter: Locator;
  readonly sortFilter: Locator;
  readonly pagination: Locator;
  readonly nextButton: Locator;
  readonly prevButton: Locator;
  readonly statsBar: Locator;

  constructor(private readonly page: Page) {
    this.searchInput = page.getByPlaceholder('Search jobs, companies, skills...');
    this.searchButton = page.getByRole('button', { name: 'Search', exact: true });
    this.jobCards = page.locator('#jobList .job-card');
    this.jobTitles = this.jobCards.locator('h3');
    this.emptyState = page.getByRole('heading', { name: 'No jobs found' });
    this.locationFilter = page.getByLabel('Filter by location');
    this.typeFilter = page.getByLabel('Type', { exact: true });
    this.categoryFilter = page.getByLabel('Category', { exact: true });
    this.sortFilter = page.getByLabel('Sort', { exact: true });
    this.pagination = page.locator('#pagination');
    this.nextButton = this.pagination.getByRole('button', { name: 'Next' });
    this.prevButton = this.pagination.getByRole('button', { name: 'Prev' });
    this.statsBar = page.locator('#statsBar');
  }

  async goto(): Promise<void> { await this.page.goto('/'); }

  async search(term: string): Promise<void> {
    await this.searchInput.fill(term);
    await this.searchButton.click();
    await this.page.waitForLoadState('networkidle');
  }

  async searchWithEnter(term: string): Promise<void> {
    await this.searchInput.fill(term);
    await this.searchInput.press('Enter');
  }

  async filterBy(filters: JobFilters): Promise<void> {
    if (filters.location !== undefined) await this.locationFilter.selectOption(filters.location);
    if (filters.type !== undefined) await this.typeFilter.selectOption(filters.type);
    if (filters.category !== undefined) await this.categoryFilter.selectOption(filters.category);
    if (filters.sort !== undefined) await this.sortFilter.selectOption(filters.sort);
  }

  jobCard(title: string): Locator { return this.jobCards.filter({ hasText: title }); }
  async openJob(title: string): Promise<void> { await this.jobCard(title).click(); }

  pageButton(n: number): Locator {
    return this.pagination.getByRole('button', { name: String(n), exact: true });
  }

  hasHorizontalScroll(): Promise<boolean> {
    return this.page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  }

  async scriptFlagSet(flag: string): Promise<boolean> {
    return this.page.evaluate((name) => (window as unknown as Record<string, unknown>)[name] === true, flag);
  }
}