# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: security\input-handling.spec.ts >> Security - input handling >> TC_SEC_09 a script in a job title is not executed on the home page
- Location: tests\security\input-handling.spec.ts:27:3

# Error details

```
Error: script from the job title ran

expect(received).toBe(expected) // Object.is equality

Expected: false
Received: true
```

# Page snapshot

```yaml
- generic [ref=e1]:
  - navigation [ref=e2]:
    - link "Dai Hire Me" [ref=e3] [cursor=pointer]:
      - /url: "#"
      - text: Dai Hire
      - generic [ref=e4]: Me
    - generic [ref=e5]:
      - link "Jobs" [ref=e6] [cursor=pointer]:
        - /url: "#"
      - link "Login" [ref=e7] [cursor=pointer]:
        - /url: "#"
      - link "Sign Up" [ref=e8] [cursor=pointer]:
        - /url: "#"
  - main [ref=e9]:
    - generic [ref=e10]:
      - heading "Find Your Next Kaam" [level=1] [ref=e11]
      - paragraph [ref=e12]: Nepal's freshest job board. Discover opportunities at top companies across the valley and beyond.
      - generic [ref=e13]:
        - textbox "Search jobs, companies, skills..." [ref=e14]: test_niroj_xss_mx46oqn578241
        - button "Search" [active] [ref=e15] [cursor=pointer]
    - generic [ref=e16]:
      - generic [ref=e17]:
        - generic [ref=e18]: "65"
        - generic [ref=e19]: Open Jobs
      - generic [ref=e20]:
        - generic [ref=e21]: "5"
        - generic [ref=e22]: Companies
      - generic [ref=e23]:
        - generic [ref=e24]: "26"
        - generic [ref=e25]: Applications
      - generic [ref=e26]:
        - generic [ref=e27]: "57"
        - generic [ref=e28]: Job Seekers
    - generic [ref=e29]:
      - search [ref=e30]:
        - generic [ref=e31]:
          - generic [ref=e32]: Filter by Location
          - combobox "Filter by location" [ref=e33]:
            - option "All Locations" [selected]
            - option "Kathmandu"
            - option "Lalitpur"
            - option "Remote"
        - generic [ref=e34]:
          - text: Type
          - combobox "Type" [ref=e35]:
            - option "All Types" [selected]
            - option "Full-time"
            - option "Part-time"
            - option "Contract"
            - option "Internship"
            - option "Remote"
        - generic [ref=e36]:
          - text: Category
          - combobox "Category" [ref=e37]:
            - option "All Categories" [selected]
            - option "Quality Assurance"
            - option "Development"
            - option "DevOps"
            - option "Data"
            - option "Marketing"
            - option "Business"
        - generic [ref=e38]:
          - text: Sort
          - combobox "Sort" [ref=e39]:
            - option "Newest" [selected]
            - option "Oldest"
            - 'option "Salary: High to Low"'
            - 'option "Salary: Low to High"'
      - button "View test_niroj_xss_mx46oqn578241<img src=x onerror=" [ref=e41] [cursor=pointer]:
        - text: at test_niroj_Company">
        - generic [ref=e42]:
          - heading "test_niroj_xss_mx46oqn578241" [level=3] [ref=e43]
          - generic [ref=e45]: test_niroj_Company
          - generic [ref=e46]:
            - generic [ref=e47]: Kathmandu
            - generic [ref=e48]: full-time
            - generic [ref=e49]: Quality Assurance
        - generic [ref=e50]:
          - text: NPR 40,000 - 60,000
          - generic [ref=e51]: per month
  - contentinfo [ref=e53]:
    - paragraph [ref=e54]: Dai Hire Me | Qrius QA Automation Capstone Project | Built with ❤ in Nepal
    - paragraph [ref=e55]: For educational purposes only. All company names are used for context.
```

# Test source

```ts
  1  | import { test, expect, json } from '../fixtures/api';
  2  | import { HomePage } from '../pages/homePage';
  3  | import { makeJob, makeUser, uniqueId } from '../fixtures/data';
  4  | import { TEST_PREFIX } from '../fixtures/env';
  5  | import type { JobDto, JobListResponse } from '../fixtures/types';
  6  | 
  7  | const SQL_PAYLOADS = ["' OR '1'='1", "'; DROP TABLE jobs; --", "' UNION SELECT NULL, NULL --"];
  8  | 
  9  | test.describe('Security - input handling', () => {
  10 |   test('TC_SEC_08 SQL injection payloads are treated as plain text', async ({ api }) => {
  11 |     for (const payload of SQL_PAYLOADS) {
  12 |       const login = await api.post('/auth/login', { data: { email: payload, password: payload } });
  13 |       expect.soft(login.status(), `login with ${payload}`).toBe(401);
  14 | 
  15 |       const search = await api.get('/jobs', { params: { search: payload } });
  16 |       expect.soft(search.status(), `search with ${payload}`).toBe(200);
  17 |       expect.soft((await json<JobListResponse>(search)).jobs, `search results for ${payload}`).toHaveLength(0);
  18 | 
  19 |       const unsafe = await api.get('/jobs/search/unsafe', { params: { q: payload } });
  20 |       expect.soft(unsafe.status(), `unsafe search with ${payload}`).toBe(200);
  21 |       expect.soft(await json<JobDto[]>(unsafe), `unsafe search results for ${payload}`).toHaveLength(0);
  22 |     }
  23 |     const stillThere = await json<JobListResponse>(await api.get('/jobs'));
  24 |     expect(stillThere.total, 'jobs table still has data').toBeGreaterThan(0);
  25 |   });
  26 | 
  27 |   test(
  28 |     'TC_SEC_09 a script in a job title is not executed on the home page',
  29 |     { annotation: { type: 'bug', description: 'BUG-07: Stored XSS: script in a job title runs on the home page' } },
  30 |     async ({ api, page }) => {
  31 |       const marker = `${TEST_PREFIX}xss_${uniqueId()}`;
  32 |       await api.createJob({ title: `${marker}<img src=x onerror="window.__xss=true">` });
  33 | 
  34 |       const home = new HomePage(page);
  35 |       await home.goto();
  36 |       await home.search(marker);
  37 | 
  38 |       await expect(home.jobCards, 'the job is listed').toHaveCount(1);
> 39 |       expect(await home.scriptFlagSet('__xss'), 'script from the job title ran').toBe(false);
     |                                                                                  ^ Error: script from the job title ran
  40 |     },
  41 |   );
  42 | 
  43 |   test(
  44 |     'TC_SEC_10 wrong data types and oversized values are rejected with 400',
  45 |     {
  46 |       annotation: {
  47 |         type: 'bug',
  48 |         description: 'BUG-08: Wrong data types and oversized input cause 500 or are accepted',
  49 |       },
  50 |     },
  51 |     async ({ api }) => {
  52 |       const user = makeUser('jobseeker');
  53 |       const registerCases: Record<string, unknown> = {
  54 |         'password as a number': { ...user, password: 1234567 },
  55 |         'email as an object': { ...user, email: { address: user.email } },
  56 |         'full name of 300 characters': { ...user, full_name: 'x'.repeat(300) },
  57 |       };
  58 |       for (const [label, data] of Object.entries(registerCases)) {
  59 |         const res = await api.post('/auth/register', { data });
  60 |         expect.soft(res.status(), `register with ${label}`).toBe(400);
  61 |       }
  62 | 
  63 |       const job = await api.post('/jobs', {
  64 |         role: 'employer',
  65 |         data: makeJob({ salary_min: 'abc' as unknown as number }),
  66 |       });
  67 |       expect.soft(job.status(), 'job with a text salary').toBe(400);
  68 |     },
  69 |   );
  70 | });
  71 | 
```