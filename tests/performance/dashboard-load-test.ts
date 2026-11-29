import http from 'k6/http';
import { check, sleep } from 'k6';
import type { Options } from 'k6/options';
import { BASE_URL, EMPLOYER, login } from './config.ts';

export const options: Options = {
  summaryTrendStats: ['avg', 'min', 'med', 'max', 'p(90)', 'p(95)', 'p(99)'],
  stages: [
    { duration: '5s', target: 5 },
    { duration: '20s', target: 5 },
    { duration: '5s', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<1000'],
    http_req_failed: ['rate<0.05'],
    checks: ['rate>0.99'],
  },
};

export function setup(): { token: string } {
  return { token: login(EMPLOYER) };
}

export default function (data: { token: string }): void {
  const res = http.get(`${BASE_URL}/api/applications`, { headers: { Authorization: `Bearer ${data.token}` } });

  check(res, {
    'status is 200': (r) => r.status === 200,
    'response time under 1s': (r) => r.timings.duration < 1000,
    'has an applications array': (r) => Array.isArray((r.json() as { applications?: unknown }).applications),
  });

  sleep(2);
}
