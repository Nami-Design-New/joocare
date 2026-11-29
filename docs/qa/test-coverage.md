# Test Coverage

- **Last updated:** 2026-11-29 (extra scenarios tested by hand with Playwright MCP)
- **Environment:** production build on `localhost:3000`, test backend `admin.joocare.cloud`
- **Run command:** `npx playwright test` (HTML report: `npm run test:report`)

## 1. Automated suite totals

The suite was run **in groups**, serially, because the test backend allows 60 requests per minute per IP (see P-15). Numbers are from the last run of each group on 2026-11-29.

| Group                                      | Command (add `--workers=1`)                                                   | Tests   | Passed  | Failed | Notes                                                                                                                                                                                      |
| ------------------------------------------ | ----------------------------------------------------------------------------- | ------- | ------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Login per role                             | `--project=setup`                                                             | 6       | 6       | 0      |                                                                                                                                                                                            |
| API                                        | `--project=api`                                                               | 91      | 91      | 0      | 4 are expected failures (QA-001, QA-002). In the full API run 90 passed; the 1 failure was a wrong test assumption (`company/home` is public on purpose), corrected and re-run             |
| Auth and access (desktop + mobile)         | `tests/e2e/auth`                                                              | 80      | 80      | 0      | 2 expected failures (QA-004)                                                                                                                                                               |
| Public pages and forms (desktop + mobile)  | `tests/e2e/navigation tests/e2e/features/jobs-public.spec.ts tests/e2e/forms` | 66      | 62      | 4      | 8 expected failures (QA-006, 008, 009, 011). **The 4 failures are unstable, not bugs in the pages:** they passed when re-run alone. They failed while the backend was rate-limiting (P-15) |
| Candidate and company page sweep (desktop) | `tests/e2e/features/private-pages.spec.ts`                                    | 31      | 27      | 4      | Failures are QA-012 (3 pages) and QA-013                                                                                                                                                   |
| Apply journey (desktop)                    | `tests/e2e/features/apply-flow.spec.ts`                                       | 4       | 4       | 0      | Creates and deletes a qa-test job                                                                                                                                                          |
| Company users (desktop)                    | `tests/e2e/features/company-users.spec.ts`                                    | 2       | 2       | 0      | Creates and deletes a qa-test member                                                                                                                                                       |
| Responsive                                 | `tests/ui/responsive.spec.ts`                                                 | 83      | 83      | 0      |                                                                                                                                                                                            |
| Accessibility                              | `tests/accessibility`                                                         | 28      | 18      | 10     | Failures are QA-015 (7 pages) and QA-021 (3 pages)                                                                                                                                         |
| Performance and SEO                        | `tests/ui/performance-seo.spec.ts`                                            | 23      | 9       | 14     | Failures are QA-017, QA-018, QA-020                                                                                                                                                        |
| **Total**                                  |                                                                               | **414** | **382** | **32** | **28 failures are confirmed bugs; 4 are rate-limit instability (passed on re-run)**                                                                                                        |

37 more tests are listed by Playwright but skipped on purpose: the page sweep, the apply journey and the company-users tests run on desktop only (451 listed in total).

How to read the results:

- **Expected failure** (`test.fail()`): the test describes a confirmed bug. It passes while the bug exists and starts failing when the bug is fixed, so it must then be turned into a normal test.
- **Failed**: the accessibility, SEO and page-sweep tests are plain checks. They fail while the bug is open and pass after the fix. Step 14 (regression) re-runs them.
- Before the next full run, wait about a minute between groups.

## 2. Step 5: authentication and authorization (cases from the test plan)

| ID                 | Result             | Notes                                                                                                                                                                                       |
| ------------------ | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AUTH-01            | Passed             | Candidate form login (desktop and mobile)                                                                                                                                                   |
| AUTH-02            | Partly tested      | Form login tested for the recruitment manager. The other four company roles signed in through the app's login endpoint, not the form                                                        |
| AUTH-03            | Passed             | Form: wrong password and empty fields. API: wrong password, empty fields. Unknown email: bug QA-001                                                                                         |
| AUTH-04            | Partly tested      | Signing out through the NextAuth endpoint clears the session. The Logout button in the UI was not clicked                                                                                   |
| AUTH-05            | Passed             | Company and candidate pages redirect to the right login with `callbackUrl`                                                                                                                  |
| AUTH-06            | Passed             | Same-site `callbackUrl` is used. `https://…` and `//…` values are ignored                                                                                                                   |
| AUTH-07            | Passed             | A logged-in candidate is sent away from both login pages                                                                                                                                    |
| AUTH-08            | Passed             | Candidate on company pages, employer on candidate pages, employer on `/`, candidate on `/for-employers`                                                                                     |
| AUTH-09            | Partly tested      | All 5 roles, 2 to 3 allowed pages and 0 to 2 blocked pages each. Not every route was tried                                                                                                  |
| AUTH-10            | Not tested         | Hidden or disabled actions per role (planned for step 6)                                                                                                                                    |
| AUTH-11            | Passed             | Backend returns 200 or 403 as expected for 4 GET endpoints × 5 roles. No write endpoints tried                                                                                              |
| AUTH-12            | Passed             | A candidate token on the company API and a company token on the candidate API both return 401                                                                                               |
| AUTH-13            | Partly tested      | Fake, malformed and empty tokens return 401 on both profile endpoints. The UI sign-out after a 401 was seen once by hand, not automated                                                     |
| AUTH-14            | Passed             | Session survives a reload and a new tab                                                                                                                                                     |
| AUTH-15            | Confirmed behavior | Found by hand with Playwright MCP, no automated test yet. See QA-003                                                                                                                        |
| AUTH-16 to AUTH-18 | Not tested         | Registration, forgot password and reset password need the mail.tm flow (next)                                                                                                               |
| AUTH-19            | Not tested         | Create-password page with a valid token                                                                                                                                                     |
| AUTH-20            | Not tested         | Change password                                                                                                                                                                             |
| AUTH-21            | Not tested         | Social login buttons                                                                                                                                                                        |
| AUTH-22            | Partly tested      | No-token visit shows the invalid-link page and makes no backend call. Valid token and another company's project id are not tested (they need an invite link from a real project assignment) |

## 3. Step 6, part 1: public pages

Explored by hand with Playwright MCP, then automated in `tests/e2e/navigation/public-pages.spec.ts`, `tests/e2e/features/jobs-public.spec.ts` and `tests/e2e/forms/contact.spec.ts` (desktop and mobile).

| ID     | Result         | Notes                                                                                                                                                             |
| ------ | -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| NAV-01 | Passed         | 8 public pages × EN and AR: HTTP 200, `lang` and `dir`, no page errors, failed requests, console errors or broken images                                          |
| NAV-02 | Passed         | Every internal link on the public pages resolves                                                                                                                  |
| NAV-03 | Not tested     | Language switch keeping the page                                                                                                                                  |
| NAV-04 | Passed         | Unknown route returns 404                                                                                                                                         |
| NAV-05 | Passed         | No broken images (checked after scrolling, for lazy images)                                                                                                       |
| PUB-01 | Passed         | Home search opens `/jobs?search=…` with results                                                                                                                   |
| PUB-02 | Passed, 2 bugs | Search, empty state, pagination, employment-type filter work. Bugs QA-005 (console error) and QA-006 (filters dropped)                                            |
| PUB-03 | Passed, 3 bugs | Job opens from the list. Apply Now when logged out asks to sign in. Bugs QA-007 (meta description), QA-008 (no return to the job), QA-011 (unknown job gives 500) |
| PUB-04 | Failed         | QA-009: every company profile returns 500. QA-010: the error page shows a technical message                                                                       |
| PUB-05 | Passed         | All validation messages, browser email check, one real send by hand (`qa-test-contact`)                                                                           |
| PUB-06 | Not tested     | Demo-request form on `/for-employers`                                                                                                                             |
| PUB-07 | Partly tested  | FAQ, about, privacy and terms load in both languages (NAV-01). The FAQ accordion was not clicked                                                                  |
| PUB-08 | Confirmed      | QA-004                                                                                                                                                            |

**Not yet tested in step 6:** candidate features (CAND-01 to CAND-11), company features (COMP-01 to COMP-16), and the role-specific actions (AUTH-10).

## 4. Step 6, part 2: candidate and company features

| ID                                                         | Result        | Notes                                                                                                                                                                                                  |
| ---------------------------------------------------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| CAND-01 to CAND-04, CAND-06, CAND-08 to CAND-11            | Partly tested | All 14 candidate pages load for a candidate without errors (except QA-012). Editing profile data, credentials and the CV builder was **not** submitted, to avoid changing the team's candidate account |
| CAND-05                                                    | Passed        | Apply through the UI with a CV on a qa-test job                                                                                                                                                        |
| CAND-07                                                    | Passed        | The application appears in My Applications                                                                                                                                                             |
| COMP-01 to COMP-03, COMP-05 to COMP-09, COMP-11 to COMP-16 | Partly tested | All 17 company pages load for the recruitment manager (except QA-012, QA-013). Their create/edit actions were not exercised                                                                            |
| COMP-04                                                    | Passed        | The company sees the new application (API)                                                                                                                                                             |
| COMP-10                                                    | Passed, 1 bug | Validation, add, find, delete. QA-014 found while testing                                                                                                                                              |
| AUTH-10                                                    | Passed        | "Post a Job" and sidebar items match each role (checked by hand for all 5 company roles)                                                                                                               |

## 5. Step 7: backend API

| ID     | Result         | Notes                                                                                                                    |
| ------ | -------------- | ------------------------------------------------------------------------------------------------------------------------ |
| API-01 | Passed         | 15 lookup lists, and `Accept-Language` switches the language                                                             |
| API-02 | Passed         | Public content endpoints, including `company/home` (public on purpose: the for-employers page)                           |
| API-03 | Passed, 2 bugs | QA-001, QA-002                                                                                                           |
| API-04 | Passed         | 401 without token, 200 with token: 8 candidate and 6 company endpoints                                                   |
| API-05 | Passed         | See AUTH-11, AUTH-12                                                                                                     |
| API-06 | Passed         | Empty contact and demo-request forms are rejected (body code 422)                                                        |
| API-07 | Passed         | Page fields agree with the rows; a page past the end returns an empty list                                               |
| API-08 | Passed         | Create, open, read and delete a qa-test job. P-16 found while doing it                                                   |
| API-09 | Passed         | `/api/searches`, `/api/og/job`; pdf-proxy and download-cv refuse outside hosts, localhost, the metadata IP and `file://` |
| API-10 | Failed         | Body `code` and HTTP status disagree on login and unknown job (QA-002, QA-011)                                           |

## 6. Step 8: responsive

| ID      | Result        | Notes                                                                                                  |
| ------- | ------------- | ------------------------------------------------------------------------------------------------------ |
| RESP-01 | Passed        | 8 public pages × 8 viewports, and 3 candidate pages at 375 px: no horizontal overflow, EN and AR       |
| RESP-02 | Passed        | Mobile menu opens and its links navigate                                                               |
| RESP-03 | Partly tested | Forms render without overflow on mobile. Filling them on mobile was only done for the jobs filter      |
| RESP-04 | Partly tested | The filter dialog fits and closes on mobile                                                            |
| RESP-05 | Passed        | Company dashboard, users and job management at 375 to 1024 px                                          |
| RESP-06 | Passed        | No clipped text seen in screenshots at 375 px (home AR, jobs, company dashboard, candidate profile AR) |

## 7. Step 9: accessibility

| ID      | Result        | Notes                                                                                        |
| ------- | ------------- | -------------------------------------------------------------------------------------------- |
| A11Y-01 | Failed        | 19 pages scanned. 1 critical rule (QA-015) and 6 serious rules (bug report section 3)        |
| A11Y-02 | Passed        | Login by keyboard with visible focus; the filter dialog closes with Escape and returns focus |
| A11Y-03 | Partly tested | Labels exist on login and contact fields. Error messages linked to fields were not checked   |
| A11Y-04 | Failed        | QA-021                                                                                       |
| A11Y-05 | Partly tested | axe found no images without alt text; 2 chart SVGs without alt (section 3)                   |

## 8. Step 10: performance and SEO

| ID      | Result   | Notes                                                                                     |
| ------- | -------- | ----------------------------------------------------------------------------------------- |
| PERF-01 | Not run  | Lighthouse is not installed. Installing it needs your approval                            |
| PERF-02 | Measured | LCP 268 to 980 ms, CLS at most 0.011 (lab, local, no throttling). Table in the bug report |
| PERF-03 | Failed   | QA-019                                                                                    |
| PERF-04 | Passed   | No duplicate GET requests on page load                                                    |
| SEO-01  | Failed   | QA-017, QA-020, QA-007                                                                    |
| SEO-02  | Failed   | QA-018                                                                                    |
| SEO-03  | Failed   | No `noindex` on auth pages; no robots.txt to disallow private areas (QA-018, QA-020)      |

## 10. Extra scenarios (tested by hand with Playwright MCP, 2026-11-29)

| Scenario                                                                                                                              | Result                            | Bugs found                       |
| ------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | -------------------------------- |
| Language switch from the same page (NAV-03)                                                                                           | Passed                            | QA-022                           |
| Demo request (PUB-06)                                                                                                                 | Passed                            | P-18, P-27                       |
| Post a job from the UI, 3 steps, then pause / close / resume / delete (COMP-02)                                                       | Passed with bugs                  | QA-023, QA-024, QA-025, QA-026   |
| Projects: create, rename, link candidate, share with hiring manager, hiring manager review, close, reopen (COMP-06, COMP-07, AUTH-22) | Passed with bugs                  | QA-027, QA-029, P-19, P-20, P-21 |
| Assessments: category, create, questions, edit, review, assign, candidate takes it, results (COMP-08, COMP-09, CAND-08)               | Passed                            | QA-029, P-22, P-23, P-24, P-26   |
| Chat between company and candidate (CAND-10, COMP-16)                                                                                 | Delivery passed, real time failed | QA-028                           |

These were run by hand, not added to the automated suite. All test data was removed afterwards: job 346 (deleted from the UI), project 19, assessment 20 and category 13 (deleted by API). The qa-test chat messages, one demo request and one contact message remain (no delete API).

## 9. Untested or blocked

| Item                                                         | Status       | Reason                                                                    |
| ------------------------------------------------------------ | ------------ | ------------------------------------------------------------------------- |
| Write endpoints for role checks (POST, PUT, DELETE per role) | Not tested   | Planned with the `qa-test-` data rules in step 7                          |
| Valid hiring-manager review link                             | Blocked      | Needs a project assigned to a hiring manager, so the backend sends a link |
| Google and LinkedIn login                                    | Out of scope | Needs real third-party accounts                                           |
| Firefox and WebKit                                           | Not run      | Optional, set `QA_ALL_BROWSERS=true`                                      |
