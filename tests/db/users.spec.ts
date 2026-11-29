import { test, expect, PG_UNIQUE_VIOLATION, type UserRow } from '../fixtures/db';
import { makeUser } from '../fixtures/data';

test.describe('Database - users', () => {
  test('TC_DB_01 a registered user is saved with the correct values', async ({ api, db }) => {
    const payload = makeUser('employer');
    const user = await api.registerUser('employer', payload);

    const row = await db.one<UserRow>('SELECT * FROM users WHERE id = $1', [user.id]);
    expect.soft(row.email, 'email').toBe(payload.email);
    expect.soft(row.full_name, 'full name').toBe(payload.full_name);
    expect.soft(row.role, 'role').toBe('employer');
    expect.soft(row.company, 'company').toBe(payload.company);
    expect.soft(row.is_active, 'is_active').toBe(true);
    expect.soft(row.created_at, 'created_at').toBeInstanceOf(Date);
  });

  test('TC_DB_02 passwords are stored as salted bcrypt hashes', async ({ api, db }) => {
    const first = await api.registerUser('jobseeker');
    const second = await api.registerUser('jobseeker');
    expect(second.password, 'both users share one password').toBe(first.password);

    const [a, b] = await Promise.all([
      db.one<UserRow>('SELECT password FROM users WHERE id = $1', [first.id]),
      db.one<UserRow>('SELECT password FROM users WHERE id = $1', [second.id]),
    ]);
    for (const row of [a, b]) {
      expect.soft(row.password, 'stored value is not the plain password').not.toBe(first.password);
      expect.soft(row.password, 'stored value is a bcrypt hash').toMatch(/^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/);
    }
    expect.soft(a.password, 'same password gives different hashes').not.toBe(b.password);
  });

  test('TC_DB_03 a duplicate email is rejected by the database and the API', async ({ api, db }) => {
    const user = await api.registerUser('jobseeker');

    const code = await db.errorCode(
      "INSERT INTO users (full_name, email, password, role) VALUES ('dup', $1, 'x', 'jobseeker')",
      [user.email],
    );
    expect.soft(code, 'direct insert error code').toBe(PG_UNIQUE_VIOLATION);

    const res = await api.post('/auth/register', { data: user });
    expect.soft(res.status(), 'API status').toBe(409);
    expect.soft(await db.count('users', 'email = $1', [user.email]), 'rows with this email').toBe(1);
  });

  test('TC_DB_04 deactivating a user is saved in the database', async ({ api, db }) => {
    const user = await api.registerUser('jobseeker');
    const before = await db.one<{ is_active: boolean }>('SELECT is_active FROM users WHERE id = $1', [user.id]);
    expect(before.is_active, 'active before').toBe(true);

    const res = await api.put(`/users/${user.id}/status`, { role: 'admin', data: { is_active: false } });
    expect(res.status(), 'API status').toBe(200);

    const after = await db.one<{ is_active: boolean; refreshed: boolean }>(
      'SELECT is_active, updated_at > created_at AS refreshed FROM users WHERE id = $1',
      [user.id],
    );
    expect.soft(after.is_active, 'active after').toBe(false);
    expect.soft(after.refreshed, 'updated_at is refreshed').toBe(true);
  });
});
