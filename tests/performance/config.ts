import http from 'k6/http';
import { check, fail } from 'k6';

export const BASE_URL = __ENV.BASE_URL ?? 'http://localhost:3000';

export const JSON_HEADERS = { 'Content-Type': 'application/json' };

export const JOBSEEKER = { email: 'ram@gmail.com', password: 'Test@123' };
export const EMPLOYER = { email: 'sita@techcorp.com', password: 'Test@123' };

export function login(credentials: { email: string; password: string }): string {
  const res = http.post(`${BASE_URL}/api/auth/login`, JSON.stringify(credentials), { headers: JSON_HEADERS });
  const ok = check(res, { 'setup login succeeded': (r) => r.status === 200 });
  if (!ok) fail(`Setup login failed with status ${res.status}`);
  return (res.json() as { token: string }).token;
}
