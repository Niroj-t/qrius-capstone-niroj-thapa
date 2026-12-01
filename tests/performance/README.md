# Performance tests (k6)

Four k6 scripts load the critical endpoints of Dai Hire Me. `performance.spec.ts` runs each one from Playwright,
checks the numbers against the limits below and attaches the k6 output and summary to the HTML report.

## Tests and limits
| Test | Script | Load | Limit |
|---|---|---|---|
| TC_PERF_01 | `jobs-load-test.ts` | GET /api/jobs, 10 users for 30s | p95 < 500ms, errors < 10% |
| TC_PERF_02 | `auth-load-test.ts` | POST /api/auth/login, 5 users for 25s | p95 < 1s, errors < 5% |
| TC_PERF_03 | `dashboard-load-test.ts` | GET /api/applications as an employer, 5 users for 30s | p95 < 1s, errors < 5% |
| TC_PERF_04 | `spike-test.ts` | GET /api/jobs, 5 users rising to 50 within 5s, held for 10s | p99 < 2s, errors < 10% |

## Baseline (local run)
Measured with the seed data on my own machine (Windows, app and k6 on the same computer, no other tests running).

| Test | Requests | avg | Limit metric | max | Errors |
|---|---|---|---|---|---|
| TC_PERF_01 job listing | 255 | 3.6 ms | p95 4.6 ms (limit 500 ms) | 17.6 ms | 0% |
| TC_PERF_02 login | 52 | 62.0 ms | p95 63.6 ms (limit 1 s) | 69.0 ms | 0% |
| TC_PERF_03 applications | 66 | 4.8 ms | p95 5.2 ms (limit 1 s) | 58.6 ms | 0% |
| TC_PERF_04 spike to 50 users | 798 | 3.4 ms | p99 5.4 ms (limit 2 s) | 53.0 ms | 0% |


