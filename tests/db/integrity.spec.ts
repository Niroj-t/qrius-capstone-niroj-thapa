import { test, expect, PG_CHECK_VIOLATION, PG_NOT_NULL_VIOLATION } from '../fixtures/db';

test.describe('Database - integrity', () => {
  test('TC_DB_10 deleting a user removes their jobs and applications', async ({ api, db }) => {
    const employer = await api.registerUser('employer');
    const job = await api.createJob({}, { token: employer.token });
    const jobId = job.id;

    const applicant = await api.registerUser('jobseeker');
    await api.apply(jobId, applicant.token);
    const otherJob = await api.createJob();
    await api.apply(otherJob.id, applicant.token);

    await db.rows('DELETE FROM users WHERE id = $1', [employer.id]);
    expect.soft(await db.count('jobs', 'employer_id = $1', [employer.id]), 'jobs of the deleted employer').toBe(0);
    expect.soft(await db.count('applications', 'job_id = $1', [jobId]), 'applications to those jobs').toBe(0);

    await db.rows('DELETE FROM users WHERE id = $1', [applicant.id]);
    expect
      .soft(
        await db.count('applications', 'applicant_id = $1', [applicant.id]),
        'applications of the deleted job seeker',
      )
      .toBe(0);
    expect.soft(await db.count('jobs', 'id = $1', [otherJob.id]), 'other job is kept').toBe(1);
  });

  test('TC_DB_11 the database rejects invalid values and missing required fields', async ({ api, db }) => {
    const job = await api.createJob();
    const seeker = await api.registerUser('jobseeker');
    const application = await api.apply(job.id, seeker.token);

    const roleCode = await db.errorCode(
      "INSERT INTO users (full_name, email, password, role) VALUES ('x', 'x@example.com', 'x', 'superuser')",
    );
    expect.soft(roleCode, 'invalid user role').toBe(PG_CHECK_VIOLATION);

    const typeCode = await db.errorCode('UPDATE jobs SET job_type = $1 WHERE id = $2', ['weekend', job.id]);
    expect.soft(typeCode, 'invalid job type').toBe(PG_CHECK_VIOLATION);

    const statusCode = await db.errorCode('UPDATE applications SET status = $1 WHERE id = $2', [
      'maybe',
      application.id,
    ]);
    expect.soft(statusCode, 'invalid application status').toBe(PG_CHECK_VIOLATION);

    const titleCode = await db.errorCode('UPDATE jobs SET title = NULL WHERE id = $1', [job.id]);
    expect.soft(titleCode, 'job without a title').toBe(PG_NOT_NULL_VIOLATION);

    const emailCode = await db.errorCode('UPDATE users SET email = NULL WHERE id = $1', [seeker.id]);
    expect.soft(emailCode, 'user without an email').toBe(PG_NOT_NULL_VIOLATION);
  });
});
