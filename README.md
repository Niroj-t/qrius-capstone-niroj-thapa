# Qrius Capstone: Dai Hire Me Test Automation

Playwright + TypeScript test suite for the **Dai Hire Me** job board (Nepal), built for the Qrius QA Automation capstone.
It uses the Page Object Model, shared fixtures and test data isolation, and covers six dimensions:
UI, API, database, security, accessibility and performance.

## What is tested

| Dimension | Tests | Folder | What it covers |
|---|---|---|---|
| UI | 15 | `tests/ui` | Register, login, logout, search, filters, pagination, job details, apply, dashboards, validation, phone layout |
| API | 25 | `tests/api` | Auth, jobs, applications, users (admin), error codes (400/401/403/404/409), filters, sorting, pagination |
| Database | 12 | `tests/db` | Persistence, password hashing, unique constraints, foreign keys, cascading deletes, salary rules |
| Security | 10 | `tests/security` | Authentication, authorization, invalid and expired tokens, role enforcement, XSS, input validation |
| Accessibility | 7 | `tests/accessibility` | axe-core rules, form labels, colour contrast, alt text, heading order, keyboard use |
| Performance | 4 | `tests/performance` | k6 load tests on jobs, login and dashboard, plus a spike test |
| **Total** | **73** | | |

The application has intentional bugs. **15 tests fail on purpose**, because they expose a real defect.
Each one is linked to a bug (BUG-01 to BUG-15) in `docs/Test_Case_Document.xlsx` and appears in the HTML report with a `bug` annotation.

## Project structure

```
docs/
  Test_Case_Document.xlsx   every test case, expected and actual results, and the Bug Log
  Release_Note.docx         scope, test counts, bugs found, limitations, how to run
test-results/
  html-report/              HTML report from the latest run
tests/
  api/ db/ security/ ui/ accessibility/ performance/    test specs, one folder per dimension
  pages/                    Page Object Model classes (all selectors live here)
  fixtures/                 shared fixtures, test data factories, token helpers, setup and teardown
playwright.config.ts
package.json
```

## Requirements

- Node.js and npm
- PostgreSQL, running
- The Dai Hire Me application (provided with the assignment)
- [k6](https://grafana.com/docs/k6/latest/set-up/install-k6/) 1.0 or newer (performance tests only)

## Setup

1. Install the dependencies and the browsers:
   ```bash
   npm install
   npx playwright install
   ```
2. Create your `.env` from the template and set your PostgreSQL password:
   ```bash
   cp .env.example .env        # on Windows: copy .env.example .env
   ```
   | Variable | Meaning |
   |---|---|
   | `BASE_URL` | App address, default `http://localhost:3000` |
   | `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` | PostgreSQL connection used by the database tests |
   | `TEST_PREFIX` | Prefix of all data the tests create, default `test_niroj_` |
   | `JWT_SECRET` | Must match the secret the app signs tokens with (default `dai-hire-me-capstone-secret-2026`) |
   | `K6_PATH` | Optional. Full path to k6 if it is not on your PATH |

   The real `.env` is not committed.
3. Start the application in its own folder (PostgreSQL must be running):
   ```bash
   createdb dai_hire_me      # first time only
   npm run db:setup          # loads the schema and seed data
   npm start                 # app runs at http://localhost:3000
   ```
   The tests check `/api/health` before they start and stop with a clear message if the app is not running.

## Run the tests

```bash
npm test                    # everything, in the browsers set up in playwright.config.ts
npm run test:chromium       # everything, chromium only
npm run test:ui-only        # UI
npm run test:api-only       # API
npm run test:db-only        # database
npm run test:security-only  # security
npm run test:a11y-only      # accessibility
npm run test:perf-only      # performance (needs k6, about 2 minutes)
npm run typecheck           # TypeScript check
```

The performance tests give cleaner numbers when run on their own, because other tests hitting the app slow them down.
Details and the baseline are in [`tests/performance/README.md`](tests/performance/README.md).

## Reports

The HTML report is written to `test-results/html-report/` after every run:
```bash
npm run report
```
Failed tests include a screenshot and a trace. Performance tests attach the k6 output and summary and record a `baseline` annotation with the measured response times.

## Test data

Every record the tests create (users, jobs, applications) starts with `TEST_PREFIX`, so parallel runs do not collide.
After the run, a global teardown deletes that data in one transaction and leaves the seed data untouched.
To keep the data for debugging, run with `KEEP_TEST_DATA=true`.

## Troubleshooting

| Problem | Fix |
|---|---|
| `Dai Hire Me is not healthy at ...` | Start PostgreSQL, then run `npm start` in the app folder |
| `JWT_SECRET must be set to sign tokens` | Add `JWT_SECRET=dai-hire-me-capstone-secret-2026` to `.env` |
| Database tests cannot connect | Check `DB_PASSWORD` and the other `DB_*` values in `.env` |
| `k6 was not found` | Install k6 or set `K6_PATH` in `.env` |
| Many tests fail after an earlier run | Reset the data with `npm run db:setup` in the app folder |
