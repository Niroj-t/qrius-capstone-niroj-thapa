import http from 'k6/http';
import { check, sleep } from 'k6';
import type { Options } from 'k6/options';
import { BASE_URL } from './config.ts';

export const options: Options = {
  summaryTrendStats: ['avg', 'min', 'med', 'max', 'p(90)', 'p(95)', 'p(99)'],
  stages: [
    { duration: '5s', target: 10 },
    { duration: '20s', target: 10 },
    { duration: '5s', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'],
    http_req_failed: ['rate<0.1'],
    checks: ['rate>0.99'],
  },
};

export default function (): void {
  const res = http.get(`${BASE_URL}/api/jobs?page=1&limit=10`);

  check(res, {
    'status is 200': (r) => r.status === 200,
    'response time under 500ms': (r) => r.timings.duration < 500,
    'has a jobs array': (r) => Array.isArray((r.json() as { jobs?: unknown }).jobs),
  });

  sleep(1);
}
