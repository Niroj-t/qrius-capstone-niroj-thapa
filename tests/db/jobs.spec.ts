import { test, expect, type JobRow } from '../fixtures/db';
import { makeJob, uniqueId } from '../fixtures/data';
import { TEST_PREFIX } from '../fixtures/env';

test.describe('Database - jobs', () => {
  test('TC_DB_05 a job created through the API is saved with its owner', async ({ api, db }) => {
    const payload = makeJob({ salary_min: 45000, salary_max: 65000, job_type: 'contract' });
    const job = await api.createJob(payload);

    const row = await db.one<JobRow>('SELECT * FROM jobs WHERE id = $1', [job.id]);
    expect.soft(row.title, 'title').toBe(payload.title);
    expect.soft(row.job_type, 'job type').toBe('contract');
    expect.soft(row.salary_min, 'salary min').toBe(45000);
    expect.soft(row.salary_max, 'salary max').toBe(65000);
    expect.soft(row.employer_id, 'owner').toBe(api.seedId('employer'));
    expect.soft(row.status, 'default status').toBe('open');
  });

  test('TC_DB_06 a job update is saved and updated_at is refreshed', async ({ api, db }) => {
    const job = await api.createJob();
    const newTitle = `${job.title} updated`;

    const res = await api.put(`/jobs/${job.id}`, { role: 'employer', data: { title: newTitle, status: 'closed' } });
    expect(res.status(), 'API status').toBe(200);

    const row = await db.one<JobRow & { refreshed: boolean }>(
      'SELECT *, updated_at > created_at AS refreshed FROM jobs WHERE id = $1',
      [job.id],
    );
    expect.soft(row.title, 'title').toBe(newTitle);
    expect.soft(row.status, 'status').toBe('closed');
    expect.soft(row.refreshed, 'updated_at is refreshed').toBe(true);
  });

  test(
    'TC_DB_12 a job with an invalid salary range is not saved',
    {
      annotation: {
        type: 'bug',
        description: 'BUG-09: Jobs with a minimum salary above the maximum or a negative salary are saved',
      },
    },
    async ({ api, db }) => {
      const cases: Array<[string, number, number]> = [
        ['minimum above maximum', 90000, 10000],
        ['negative salary', -5, 10],
      ];
      for (const [label, salary_min, salary_max] of cases) {
        const title = `${TEST_PREFIX}salary_${uniqueId()}`;
        const res = await api.post('/jobs', { role: 'employer', data: makeJob({ title, salary_min, salary_max }) });
        expect.soft(res.status(), `${label}: API status`).toBe(400);
        expect.soft(await db.count('jobs', 'title = $1', [title]), `${label}: rows saved`).toBe(0);
      }
    },
  );
});
