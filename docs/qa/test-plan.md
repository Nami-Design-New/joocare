# Test Plan: Joo Care

- **Date:** 2026-11-29
- **Inputs:** [project-discovery.md](project-discovery.md)
- **Status:** approved scope. Each phase reports its results before the next one starts.

## 1. Scope

**In scope:**

- Functional UI tests of every route listed in the discovery report, in EN and AR.
- Backend API tests for the endpoints the frontend uses.
- Authentication and role-based access.
- Responsive layouts.
- Accessibility.
- Performance and SEO.
- Regression runs after approved fixes.

**Out of scope, with the reason:**

| Item                                           | Reason                                                                                                                             |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Google and LinkedIn login (full flow)          | Needs real third-party accounts and consent screens. We only check that the buttons start the OAuth redirect                       |
| `api/deploy-hook`                              | Starts a real server deploy                                                                                                        |
| Push notifications (Firebase Messaging)        | Needs browser notification permission and a real device token. We only check that the page doesn't break when permission is denied |
| Real-time chat delivery between two live users | Covered with two browser contexts where possible. Otherwise marked blocked                                                         |
| Load and stress testing                        | Not requested. The backend is a shared test server                                                                                 |

## 2. Environment

| Item                     | Value                                                                                                                    |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| App                      | Production build (`npm run build`, then `npm run start`) at `QA_BASE_URL` (default `http://localhost:3000`)              |
| Backend                  | `admin.joocare.cloud`: the **test** server, confirmed by the team                                                        |
| Browsers                 | Chromium desktop (1440×900) and Chromium mobile (Pixel 7) by default. Firefox and WebKit run with `QA_ALL_BROWSERS=true` |
| Responsive viewports     | 375×812, 390×844, 430×932, 768×1024, 1024×768, 1280×800, 1440×900, 1920×1080                                             |
| Settings and credentials | `.env.test` (gitignored). Never copied into reports                                                                      |

## 3. Test accounts

All accounts are on the test server. Their credentials are only in `.env.test`.

| Role                | Account                                    | Origin                                             |
| ------------------- | ------------------------------------------ | -------------------------------------------------- |
| candidate           | team-provided candidate account            | provided by the team                               |
| recruitment_manager | team-provided company account ("careplus") | provided by the team                               |
| admin               | `qa-test-admin`                            | created by QA under careplus, with a mail.tm inbox |
| recruiter           | `qa-test-recruiter`                        | created by QA under careplus, with a mail.tm inbox |
| branding_specialist | `qa-test-branding_specialist`              | created by QA under careplus, with a mail.tm inbox |
| hiring_manager      | `qa-test-hiring_manager`                   | created by QA under careplus, with a mail.tm inbox |

`tests/fixtures/auth.setup.ts` logs in once per role, checks the session's `authRole` and `companyRole`, and saves the browser state to `playwright/.auth/`.

## 4. Test data rules

- Every record a test creates starts with `qa-test-`. Use `uniqueName()` from `tests/data/test-data.ts`.
- Tests never edit or delete records they did not create. A test that changes data deletes what it created at the end, where the API allows it.
- New emails (registration, invites, OTP) use mail.tm inboxes. temp-mail.org blocks automated browsers with a Cloudflare check.
- The team-provided accounts are never deleted and their passwords are never changed. Tests that change a password or email use a `qa-test-` account.
- Cases marked **M** in section 6 create or change data.

## 5. Test levels and tools

| Level                        | Folder                                         | Tool                                                                                                              |
| ---------------------------- | ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Auth and access control      | `tests/e2e/auth/`                              | Playwright with saved sessions per role                                                                           |
| Navigation and page behavior | `tests/e2e/navigation/`, `tests/e2e/features/` | Playwright with the `pageIssues` monitor (console errors, page errors, failed requests)                           |
| Forms and validation         | `tests/e2e/forms/`                             | Playwright                                                                                                        |
| Backend API                  | `tests/api/`                                   | Playwright `APIRequestContext` with `tests/utils/backend-api.ts`. Checks both the HTTP status and the body `code` |
| Responsive                   | `tests/ui/`                                    | Playwright viewports and screenshots of confirmed problems                                                        |
| Accessibility                | `tests/accessibility/`                         | `@axe-core/playwright` and keyboard checks                                                                        |
| Performance and SEO          | `tests/ui/` and Lighthouse where available     | Only measured values are reported                                                                                 |
| Exploratory                  | n/a                                            | Playwright MCP                                                                                                    |

## 6. Test cases

**Priority:**

- P0: blocks a release.
- P1: a main journey.
- P2: secondary behavior.
- P3: cosmetic.

### 6.1 Authentication and authorization (step 5)

| ID      | Case                                                                                                                                               | Priority |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| AUTH-01 | Candidate login with valid credentials redirects to `/` and creates a session with `authRole=candidate`                                            | P0       |
| AUTH-02 | Employer login (each company role) lands on that role's home page                                                                                  | P0       |
| AUTH-03 | Wrong password, unknown email and empty fields show a translated error, and no session is created                                                  | P0       |
| AUTH-04 | Logout clears the session; protected pages then redirect to login                                                                                  | P0       |
| AUTH-05 | A logged-out user on any `/candidate/*` or `/company/*` page is sent to the right login with `callbackUrl`                                         | P0       |
| AUTH-06 | After login, the user returns to `callbackUrl`. An external or unsafe `callbackUrl` is ignored                                                     | P0       |
| AUTH-07 | A logged-in user on `/auth/*` is redirected away                                                                                                   | P1       |
| AUTH-08 | A candidate cannot open `/company/*`, and an employer cannot open `/candidate/*`                                                                   | P0       |
| AUTH-09 | Company role matrix: each role can open its allowed pages and is redirected from every other company page                                          | P0       |
| AUTH-10 | Company actions are hidden or disabled for roles without them (for example, post-job for non-recruiters)                                           | P1       |
| AUTH-11 | Backend enforces roles: each company role calls API endpoints outside its permissions and gets 401/403                                             | P0       |
| AUTH-12 | Candidate token on company endpoints, and company token on candidate endpoints, are rejected                                                       | P0       |
| AUTH-13 | Invalid, expired and tampered backend tokens get 401, and the UI's 401 handler signs the user out                                                  | P0       |
| AUTH-14 | Session survives a reload and a new tab                                                                                                            | P1       |
| AUTH-15 | Credentials provider given only an `accessToken` (discovery item 8.1): check what session it creates and whether the backend rejects calls with it | P0       |
| AUTH-16 | Candidate registration with a mail.tm inbox: validation, OTP email, verify-otp, auto sign-in (**M**)                                               | P1       |
| AUTH-17 | Employer registration (**M**)                                                                                                                      | P1       |
| AUTH-18 | Forgot password and reset password for both roles, using a `qa-test-` account (**M**)                                                              | P1       |
| AUTH-19 | Employer create-password: valid invite token, invalid token, reused token                                                                          | P1       |
| AUTH-20 | Change password: validation rules and a wrong current password (**M** only on `qa-test-` accounts)                                                 | P1       |
| AUTH-21 | Social login buttons start the OAuth redirect for the right provider and role                                                                      | P2       |
| AUTH-22 | `/hiring-manager/[projectId]`: access without and with an invite token, and with another company's project id                                      | P0       |

### 6.2 Public pages and navigation (step 6)

| ID     | Case                                                                                                                      | Priority |
| ------ | ------------------------------------------------------------------------------------------------------------------------- | -------- |
| NAV-01 | Every public page loads with a 200 in EN and AR, with the correct `lang` and `dir`, and no page errors or failed requests | P0       |
| NAV-02 | Header and footer links go to working pages. No broken internal links                                                     | P1       |
| NAV-03 | Language switch keeps the current page and swaps the locale                                                               | P1       |
| NAV-04 | Unknown routes show the 404 page                                                                                          | P2       |
| NAV-05 | No broken images on public pages                                                                                          | P2       |
| PUB-01 | Home: sections render from `/home`, search submits to `/jobs` with the query                                              | P1       |
| PUB-02 | Jobs: search, filters, sorting, pagination (only when total exceeds the page size), empty state                           | P0       |
| PUB-03 | Job details: content, apply button behavior when logged out (goes to login) and when logged in as a candidate             | P0       |
| PUB-04 | Shared company profile: details and jobs list. An invalid slug shows the not-found or error state                         | P1       |
| PUB-05 | Contact form: validation and a successful send (**M**)                                                                    | P2       |
| PUB-06 | For-employers: demo-request form validation and a successful send (**M**)                                                 | P2       |
| PUB-07 | FAQ accordion, about, privacy and terms content loads in both languages                                                   | P3       |
| PUB-08 | `/shared-copmonents-page` is publicly reachable (discovery item 8.5): confirm and report                                  | P2       |

### 6.3 Candidate features (step 6)

| ID      | Case                                                                                                                             | Priority |
| ------- | -------------------------------------------------------------------------------------------------------------------------------- | -------- |
| CAND-01 | Profile page shows data from `auth/profile`. Edit basic info with validation (**M**, with original values restored)              | P1       |
| CAND-02 | Additional info, skills, education, experience: add, edit and delete a `qa-test-` entry (**M**)                                  | P1       |
| CAND-03 | Credentials (certificates, licenses, qualifications): list, add, edit, delete a `qa-test-` entry, file upload validation (**M**) | P1       |
| CAND-04 | CV builder: step navigation, validation, progress, upload and delete CV (**M**)                                                  | P1       |
| CAND-05 | Apply to a job, then see it in applications with the right status (**M**)                                                        | P0       |
| CAND-06 | Saved jobs: save and unsave (**M**)                                                                                              | P2       |
| CAND-07 | Applications list: filters, pagination, empty state                                                                              | P1       |
| CAND-08 | Assessment page: load, answer and submit flow on an assigned assessment, and an invalid id                                       | P1       |
| CAND-09 | AI job match, CV match ATS, profile insights: load, empty and error states                                                       | P2       |
| CAND-10 | Chat: conversation list, open a conversation, send a message (**M**)                                                             | P2       |
| CAND-11 | Settings: basic info and change password (see AUTH-20)                                                                           | P1       |

### 6.4 Company features (step 6)

| ID      | Case                                                                                                                       | Priority |
| ------- | -------------------------------------------------------------------------------------------------------------------------- | -------- |
| COMP-01 | Dashboard and active jobs: stats and lists load, empty states                                                              | P1       |
| COMP-02 | Post job: every step's validation, save, edit, status change, then delete the `qa-test-` job (**M**)                       | P0       |
| COMP-03 | Job management: list, search, filters, pagination, status actions                                                          | P1       |
| COMP-04 | Job candidates: list, filters page, candidate profile, move status                                                         | P1       |
| COMP-05 | Talent database: search, filters, pin and unpin (**M**)                                                                    | P1       |
| COMP-06 | Projects: create, edit, add candidates, assign to hiring manager, close and reopen, delete (**M**)                         | P1       |
| COMP-07 | Shared project view as hiring manager: review and interview actions                                                        | P1       |
| COMP-08 | Assessments: categories, create assessment and questions, change status, assign, then delete (**M**)                       | P1       |
| COMP-09 | Assessment results: list, detail, add, edit and delete a note (**M**)                                                      | P2       |
| COMP-10 | Users: list, search, role filter, add, edit and delete a `qa-test-` member, form validation (**M**)                        | P1       |
| COMP-11 | Roles and permissions page matches the role matrix                                                                         | P2       |
| COMP-12 | Recruiter activity: stats, filters                                                                                         | P2       |
| COMP-13 | Company profile: view and edit with validation (**M**, with original values restored)                                      | P1       |
| COMP-14 | Account settings: basic info, business verification upload validation, change password (**M** on `qa-test-` accounts only) | P1       |
| COMP-15 | Complete account flow                                                                                                      | P2       |
| COMP-16 | Company chat: conversations, send a message, bulk message (**M**)                                                          | P2       |

### 6.5 Backend API (step 7)

| ID     | Case                                                                                                                                    | Priority |
| ------ | --------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| API-01 | Public lookup endpoints: 200, `data` shape, pagination on and off, `Accept-Language` changes the text                                   | P1       |
| API-02 | Public content endpoints (`home`, `setting`, `about`, `faqs`, `privacy`, `terms`): 200 and the expected fields                          | P2       |
| API-03 | Login endpoints: valid credentials, wrong password, missing fields, response shape (token and user)                                     | P0       |
| API-04 | Every authenticated GET used by the frontend: without a token returns 401, an invalid token returns 401, a valid token returns 200      | P0       |
| API-05 | Role enforcement: see AUTH-11 and AUTH-12                                                                                               | P0       |
| API-06 | Validation: required fields and wrong types on create endpoints return 422 with field errors                                            | P1       |
| API-07 | Pagination fields (`total`, `per_page`, `last_page`) agree with the returned rows. Filters and sorting change the results               | P1       |
| API-08 | Create, read, update and delete on `qa-test-` records stay consistent (**M**)                                                           | P1       |
| API-09 | Next API routes: `api/searches` and `api/og/job` respond, and `api/pdf-proxy` and `api/download-cv` reject hosts outside the allow-list | P0       |
| API-10 | Body `code` agrees with the HTTP status (the app reads both)                                                                            | P2       |

### 6.6 Responsive (step 8)

| ID      | Case                                                                      | Priority |
| ------- | ------------------------------------------------------------------------- | -------- |
| RESP-01 | No horizontal overflow on the main pages at every viewport, in EN and AR  | P1       |
| RESP-02 | Header and mobile menu open, close and navigate                           | P1       |
| RESP-03 | Forms (login, register, post job, member form) are usable on mobile       | P1       |
| RESP-04 | Modals and drawers fit the viewport and can be closed                     | P2       |
| RESP-05 | Company sidebar layout on tablet and mobile                               | P1       |
| RESP-06 | Tables and lists on small screens: scroll or card layout, no clipped text | P2       |

### 6.7 Accessibility (step 9)

| ID      | Case                                                                                                                | Priority |
| ------- | ------------------------------------------------------------------------------------------------------------------- | -------- |
| A11Y-01 | axe scan (WCAG 2.1 A and AA) of public, auth, candidate and company pages, in EN and AR. Findings grouped by impact | P1       |
| A11Y-02 | Keyboard: tab order, visible focus, modals trap focus and close with Esc, skip to content                           | P1       |
| A11Y-03 | Forms: labels, error messages linked to their fields, required fields marked                                        | P1       |
| A11Y-04 | Headings: one `h1` per page, no skipped levels                                                                      | P2       |
| A11Y-05 | Images have alt text. Icon-only buttons have accessible names                                                       | P2       |

### 6.8 Performance and SEO (step 10)

| ID      | Case                                                                                                                | Priority |
| ------- | ------------------------------------------------------------------------------------------------------------------- | -------- |
| PERF-01 | Lighthouse (mobile and desktop) on home, jobs, job details, for-employers. Only measured scores are reported        | P2       |
| PERF-02 | Core Web Vitals (LCP, CLS, INP where measurable) on the same pages                                                  | P2       |
| PERF-03 | Large images and assets, unoptimized images                                                                         | P2       |
| PERF-04 | Duplicate or repeated API calls on page load and on navigation                                                      | P2       |
| SEO-01  | Title, meta description, canonical and Open Graph tags on every public page, in both languages (discovery item 8.4) | P2       |
| SEO-02  | `robots.txt`, sitemap, and `hreflang` alternates for EN and AR                                                      | P2       |
| SEO-03  | Private pages (candidate, company, auth) are not indexable                                                          | P2       |

## 7. Order of work

1. Step 5: authentication and authorization (6.1).
2. Step 6: frontend functional tests (6.2 to 6.4), plus exploratory checks with Playwright MCP.
3. Step 7: backend API (6.5).
4. Step 8: responsive (6.6).
5. Step 9: accessibility (6.7).
6. Step 10: performance and SEO (6.8).
7. Step 11: bug report.
8. Step 12: wait for approval.
9. Steps 13 to 15: approved fixes, regression, final report.

## 8. Entry and exit criteria

- **Entry:** the production build runs locally, the test backend is reachable, and the auth setup passes for all roles.
- **Exit for each step:** every case in that step is passed, failed with a bug ID, or blocked with a reason. Results go to `test-coverage.md`, and confirmed bugs go to `bug-report.md`.
- A case counts as passed only if it was executed. An unavailable service makes a case blocked, not passed.

## 9. Risks

| Risk                                                                          | Mitigation                                                                |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Shared test server: other people's data changes during runs                   | Assert on `qa-test-` data or on structure, not on exact counts            |
| mail.tm rate limits (HTTP 429) and blocked usernames (for example "branding") | Retry with a delay, keep inbox names short                                |
| Slow or flaky backend responses                                               | 60s test timeout, retries only in CI, flaky tests reported as such        |
| `next dev` on Windows leaves orphaned workers and runs out of memory          | Test against the production build                                         |
| QA members (`qa-test-*`) stay in the careplus company                         | Listed in this plan. Removed at the end of the QA cycle if the team wants |

## 10. Reporting

| File                           | Content                                                                              |
| ------------------------------ | ------------------------------------------------------------------------------------ |
| `docs/qa/test-coverage.md`     | Results per case and per page: total, passed, failed, blocked, not tested            |
| `docs/qa/bug-report.md`        | Confirmed bugs (`QA-001`, …), plus a separate list of possible and unverified issues |
| `docs/qa/regression-report.md` | Results after approved fixes                                                         |
| `playwright-report/`           | HTML report with traces, screenshots and videos of failures (`npm run test:report`)  |
