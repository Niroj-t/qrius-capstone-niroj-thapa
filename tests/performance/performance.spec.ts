import { execFile } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { promisify } from 'node:util';
import { test, expect } from '@playwright/test';
import { BASE_URL } from '../fixtures/env';

const run = promisify(execFile);
const K6_PATH = process.env.K6_PATH ?? 'k6';

interface Scenario {
  title: string;
  script: string;
  percentile: 'p(95)' | 'p(99)';
  maxMs: number;
  maxErrorRate: number;
}

interface K6Summary {
  metrics: {
    http_req_duration: Record<string, number>;
    http_req_failed: { value: number };
    http_reqs: { count: number; rate: number };
    checks?: { value: number };
  };
}

const scenarios: Scenario[] = [
  {
    title: 'TC_PERF_01 job listing stays under 500ms (p95) with 10 users',
    script: 'jobs-load-test.ts',
    percentile: 'p(95)',
    maxMs: 500,
    maxErrorRate: 0.1,
  },
  {
    title: 'TC_PERF_02 login stays under 1s (p95) with 5 users',
    script: 'auth-load-test.ts',
    percentile: 'p(95)',
    maxMs: 1000,
    maxErrorRate: 0.05,
  },
  {
    title: 'TC_PERF_03 applications dashboard stays under 1s (p95) with 5 users',
    script: 'dashboard-load-test.ts',
    percentile: 'p(95)',
    maxMs: 1000,
    maxErrorRate: 0.05,
  },
  {
    title: 'TC_PERF_04 job listing survives a spike to 50 users (p99 under 2s)',
    script: 'spike-test.ts',
    percentile: 'p(99)',
    maxMs: 2000,
    maxErrorRate: 0.1,
  },
];

async function runK6(script: string, summaryPath: string): Promise<{ exitCode: number; output: string }> {
  const args = [
    'run',
    '--quiet',
    '--summary-export',
    summaryPath,
    '-e',
    `BASE_URL=${BASE_URL}`,
    `tests/performance/${script}`,
  ];
  try {
    const { stdout } = await run(K6_PATH, args, {
      env: { ...process.env, K6_NO_USAGE_REPORT: 'true' },
      maxBuffer: 16 * 1024 * 1024,
    });
    return { exitCode: 0, output: stdout };
  } catch (err) {
    const failure = err as { code?: number | string; stdout?: string };
    if (failure.code === 'ENOENT') {
      throw new Error(`k6 was not found at "${K6_PATH}". Install k6 (see tests/performance/README.md) or set K6_PATH.`);
    }
    return { exitCode: typeof failure.code === 'number' ? failure.code : 1, output: failure.stdout ?? '' };
  }
}

test.describe.configure({ mode: 'serial' });

test.describe('Performance - k6 load tests', () => {
  test.setTimeout(120_000);

  for (const scenario of scenarios) {
    test(scenario.title, async ({}, testInfo) => {
      const summaryPath = testInfo.outputPath(`${scenario.script}.summary.json`);
      const { exitCode, output } = await runK6(scenario.script, summaryPath);

      await testInfo.attach('k6-output', { body: output, contentType: 'text/plain' });
      await testInfo.attach('k6-summary', { path: summaryPath, contentType: 'application/json' });

      const { metrics } = JSON.parse(await readFile(summaryPath, 'utf8')) as K6Summary;
      const duration = metrics.http_req_duration;
      const measured = duration[scenario.percentile] ?? Number.NaN;
      const errorRate = metrics.http_req_failed.value;

      testInfo.annotations.push({
        type: 'baseline',
        description:
          `avg ${duration.avg?.toFixed(1)}ms, ${scenario.percentile} ${measured.toFixed(1)}ms, ` +
          `max ${duration.max?.toFixed(1)}ms, errors ${(errorRate * 100).toFixed(2)}%, ` +
          `${metrics.http_reqs.count} requests at ${metrics.http_reqs.rate.toFixed(1)}/s`,
      });

      expect.soft(measured, `${scenario.percentile} response time in ms`).toBeLessThan(scenario.maxMs);
      expect.soft(errorRate, 'error rate').toBeLessThan(scenario.maxErrorRate);
      if (metrics.checks) expect.soft(metrics.checks.value, 'share of passed checks').toBeGreaterThanOrEqual(0.99);
      expect.soft(exitCode, 'k6 exit code (0 means every k6 threshold passed)').toBe(0);
    });
  }
});
