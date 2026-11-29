import { test, expect, PG_UNIQUE_VIOLATION, type ApplicationRow } from '../fixtures/db';

test.describe('Database - applications', () => {
  test('TC_DB_07 an application and its status change are saved', async ({ api, db }) => {
    const job = await api.createJob();
    const seeker = await api.registerUser('jobseeker');
    const application = await api.apply(job.id, seeker.token, 'My cover letter');

    const saved = await db.one<ApplicationRow>('SELECT * FROM applications WHERE id = $1', [application.id]);
    expect.soft(saved.job_id, 'job id').toBe(job.id);
    expect.soft(saved.applicant_id, 'applicant id').toBe(seeker.id);
    expect.soft(saved.cover_letter, 'cover letter').toBe('My cover letter');
    expect.soft(saved.status, 'initial status').toBe('pending');

    const res = await api.put(`/applications/${application.id}`, { role: 'employer', data: { status: 'hired' } });
    expect(res.status(), 'API status').toBe(200);
    const updated = await db.one<ApplicationRow>('SELECT * FROM applications WHERE id = $1', [application.id]);
    expect.soft(updated.status, 'status after update').toBe('hired');
  });

  test('TC_DB_08 one job cannot have two applications from the same user', async ({ api, db }) => {
    const job = await api.createJob();
    const seeker = await api.registerUser('jobseeker');
    await api.apply(job.id, seeker.token);

    const code = await db.errorCode('INSERT INTO applications (job_id, applicant_id) VALUES ($1, $2)', [
      job.id,
      seeker.id,
    ]);
    expect.soft(code, 'direct insert error code').toBe(PG_UNIQUE_VIOLATION);

    const res = await api.post('/applications', { token: seeker.token, data: { job_id: job.id } });
    expect.soft(res.status(), 'API status').toBe(409);
    expect
      .soft(await db.count('applications', 'job_id = $1 AND applicant_id = $2', [job.id, seeker.id]), 'rows saved')
      .toBe(1);
  });

  test('TC_DB_09 deleting a job also deletes its applications', async ({ api, db }) => {
    const job = await api.createJob();
    const seeker = await api.registerUser('jobseeker');
    await api.apply(job.id, seeker.token);
    expect(await db.count('applications', 'job_id = $1', [job.id]), 'applications before').toBe(1);

    const res = await api.del(`/jobs/${job.id}`, { role: 'employer' });
    expect(res.status(), 'API status').toBe(200);

    expect.soft(await db.count('jobs', 'id = $1', [job.id]), 'job rows').toBe(0);
    expect.soft(await db.count('applications', 'job_id = $1', [job.id]), 'application rows').toBe(0);
    expect.soft(await db.count('users', 'id = $1', [seeker.id]), 'applicant is kept').toBe(1);
  });
});
