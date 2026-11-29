import http from 'k6/http';
import { check, sleep } from 'k6';
import type { Options } from 'k6/options';
import { BASE_URL, JOBSEEKER, JSON_HEADERS } from './config.ts';

export const options: Options = {
  summaryTrendStats: ['avg', 'min', 'med', 'max', 'p(90)', 'p(95)', 'p(99)'],
  stages: [
    { duration: '5s', target: 5 },
    { duration: '15s', target: 5 },
    { duration: '5s', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<1000'],
    http_req_failed: ['rate<0.05'],
    checks: ['rate>0.99'],
  },
};

export default function (): void {
  const res = http.post(`${BASE_URL}/api/auth/login`, JSON.stringify(JOBSEEKER), { headers: JSON_HEADERS });

  check(res, {
    'status is 200': (r) => r.status === 200,
    'response time under 1s': (r) => r.timings.duration < 1000,
    'has a token': (r) => typeof (r.json() as { token?: unknown }).token === 'string',
  });

  sleep(2);
}
