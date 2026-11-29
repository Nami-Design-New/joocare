# Bug Report

- **Last updated:** 2026-11-29 (extra scenarios: chat, demo request, language switch, post job UI, projects, assessments)
- **Status:** QA-006, QA-008, QA-016 and QA-017 are fixed and retested. QA-018 is partly fixed. All other bugs are open. See `regression-report.md`.
- Credentials, tokens and personal data are never included in this report.

## Summary

29 confirmed bugs: **4 High, 13 Medium, 12 Low**. 27 possible issues need a decision or more testing (section 2).

| ID     | Title                                                                        | Category    | Severity | Priority | Fix in   |
| ------ | ---------------------------------------------------------------------------- | ----------- | -------- | -------- | -------- |
| QA-009 | Every public company profile returns a server error                          | API         | High     | P0       | Backend  |
| QA-017 | Canonical URLs on /jobs and /faq point to the admin domain (fixed)           | SEO         | High     | P1       | Frontend |
| QA-018 | robots.txt, sitemap.xml and favicon.ico return a server error (partly fixed) | SEO         | High     | P1       | Frontend |
| QA-001 | Login reveals which emails are registered                                    | Security    | Medium   | P1       | Backend  |
| QA-006 | Applying job filters drops filters in closed sections (fixed)                | Functional  | Medium   | P1       | Frontend |
| QA-008 | Logging in from "Apply Now" does not return to the job (fixed)               | Functional  | Medium   | P1       | Frontend |
| QA-015 | Dropdown buttons have no accessible name                                     | UI          | Medium   | P1       | Frontend |
| QA-016 | The full API collection is publicly downloadable (fixed)                     | Security    | Medium   | P1       | Frontend |
| QA-011 | An unknown job shows a server error instead of "not found"                   | Functional  | Medium   | P2       | Both     |
| QA-014 | Adding a member with an undeliverable email shows "Server Error"             | API         | Medium   | P2       | Backend  |
| QA-019 | /for-employers downloads about 9 MB of animated GIFs                         | Performance | Medium   | P2       | Content  |
| QA-020 | Most public pages share one title and have no canonical or hreflang          | SEO         | Medium   | P2       | Frontend |
| QA-003 | The login accepts any accessToken and creates a session                      | Security    | Low      | P2       | Frontend |
| QA-010 | The error page shows a technical message to users                            | UI          | Low      | P2       | Frontend |
| QA-002 | Login endpoints use non-standard HTTP statuses                               | API         | Low      | P3       | Backend  |
| QA-004 | An internal demo page is open to anyone                                      | Functional  | Low      | P3       | Frontend |
| QA-005 | The jobs empty state logs a missing-translation error                        | Functional  | Low      | P3       | Frontend |
| QA-007 | Job meta descriptions contain a literal &nbsp;                               | SEO         | Low      | P3       | Frontend |
| QA-012 | Phone fields log an E.164 warning on load                                    | Functional  | Low      | P3       | Frontend |
| QA-013 | The company profile page requests a broken URL                               | Functional  | Low      | P3       | Frontend |
| QA-021 | Heading structure is broken on several public pages                          | UI          | Low      | P3       | Frontend |
| QA-025 | A job with the title "Other" can never be posted                             | Functional  | High     | P1       | Both     |
| QA-023 | A field marked "(Optional)" is required by the server                        | Functional  | Medium   | P2       | Both     |
| QA-026 | Pausing a job does not update the job page                                   | Functional  | Medium   | P2       | Frontend |
| QA-027 | "Create Project" from a candidate does not add the candidate                 | Functional  | Medium   | P2       | Frontend |
| QA-028 | Chat does not update in real time                                            | Functional  | Medium   | P2       | Frontend |
| QA-022 | Arabic job page title contains an English word                               | UI          | Low      | P3       | Frontend |
| QA-024 | Post job shows a raw translation key                                         | UI          | Low      | P3       | Frontend |
| QA-029 | Pagination shown for a single page                                           | UI          | Low      | P3       | Frontend |

## 1. Confirmed bugs

Each one was reproduced and has an automated test or a recorded manual check.

### QA-001: Login tells an attacker whether an email has an account

| Field              | Details                                                                                                                                                                                                                              |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Bug ID             | QA-001                                                                                                                                                                                                                               |
| Title              | Login error messages reveal which emails are registered                                                                                                                                                                              |
| Page               | `/auth/candidate/login`, `/auth/employer/login`, and the backend `POST …/auth/login` for both areas                                                                                                                                  |
| Category           | Security                                                                                                                                                                                                                             |
| Severity           | Medium                                                                                                                                                                                                                               |
| Priority           | P1                                                                                                                                                                                                                                   |
| Steps to Reproduce | 1. Send the login request with an email that has no account and any password. 2. Send it again with an email that has an account and a wrong password. 3. Compare the two answers. The login form shows the same messages in a toast |
| Expected Result    | Both cases give the same message and the same HTTP status (for example "Invalid credentials")                                                                                                                                        |
| Actual Result      | Unknown email: HTTP 200, body code 422, message "Email not found". Known email with a wrong password: HTTP 404, message "Invalid credentials"                                                                                        |
| Evidence           | Tests `candidate: unknown and known emails get the same answer` and the employer version, in `tests/api/auth-roles.spec.ts` (expected failures). Responses checked by hand on 2026-11-29                                             |
| Root Cause         | Backend (Laravel) validates the email's existence before checking the password                                                                                                                                                       |
| Suggested Fix      | Return one generic error for both cases, with the same status. Add or keep rate limiting (it exists: HTTP 429 after many attempts)                                                                                                   |
| Status             | Open                                                                                                                                                                                                                                 |

### QA-002: Login endpoints use non-standard HTTP statuses

| Field              | Details                                                                                                                                                                                                                        |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Bug ID             | QA-002                                                                                                                                                                                                                         |
| Title              | Login validation errors return HTTP 200, and a wrong password returns HTTP 404                                                                                                                                                 |
| Page               | Backend `POST …/auth/login` (candidate and company)                                                                                                                                                                            |
| Category           | API                                                                                                                                                                                                                            |
| Severity           | Low                                                                                                                                                                                                                            |
| Priority           | P3                                                                                                                                                                                                                             |
| Steps to Reproduce | 1. `POST auth/login` with empty email and password. 2. `POST auth/login` with a known email and a wrong password                                                                                                               |
| Expected Result    | A 4xx status: 422 for validation errors, 401 for wrong credentials                                                                                                                                                             |
| Actual Result      | Empty fields: HTTP **200** with `code: 422` in the body. Wrong password: HTTP **404**                                                                                                                                          |
| Evidence           | Tests `validation error uses an HTTP 4xx status` (expected failures) in `tests/api/auth-roles.spec.ts`                                                                                                                         |
| Root Cause         | Backend puts the status in the body `code` field. The frontend reads that field (`resolveStatusCode` in `fetch-manager.ts`), so users are not affected. Other clients, proxies and monitoring tools will read these as success |
| Suggested Fix      | Make the HTTP status match the body `code`. Use 401 or 422 for wrong credentials, not 404                                                                                                                                      |
| Status             | Open                                                                                                                                                                                                                           |

### QA-003: The login accepts any `accessToken` and creates a session without checking it

| Field              | Details                                                                                                                                                                                                                                                                               |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Bug ID             | QA-003                                                                                                                                                                                                                                                                                |
| Title              | Credentials providers create a session from an unverified `accessToken`                                                                                                                                                                                                               |
| Page               | `/api/auth/callback/candidate-credentials` and `/api/auth/callback/employer-credentials` (`src/auth.ts`)                                                                                                                                                                              |
| Category           | Security                                                                                                                                                                                                                                                                              |
| Severity           | Low (defense in depth: the backend rejects the token)                                                                                                                                                                                                                                 |
| Priority           | P2                                                                                                                                                                                                                                                                                    |
| Steps to Reproduce | 1. Get a CSRF token from `/api/auth/csrf`. 2. POST to `/api/auth/callback/employer-credentials` with `accessToken=<any text>`. 3. Read `/api/auth/session`                                                                                                                            |
| Expected Result    | Sign-in fails unless the token is valid                                                                                                                                                                                                                                               |
| Actual Result      | HTTP 200. The session has `authRole=employer`, no `companyRole`, and the fake token. The page proxy treats a session with no `companyRole` as full access. Every backend call then returns 401 "Unauthenticated", and the app signs the user out. Checked by hand with Playwright MCP |
| Evidence           | Manual check with Playwright MCP on 2026-11-29. Backend answers (HTTP 401) for `company-admins` and `auth/profile` with the fake token. No automated test yet                                                                                                                         |
| Root Cause         | `authorize()` returns a user for any `credentials.accessToken` (it exists for the post-registration sign-in)                                                                                                                                                                          |
| Suggested Fix      | Check the token against `auth/profile` before returning the user, or sign the registration token another way. Also treat a missing `companyRole` as no access for employers once old sessions have expired                                                                            |
| Status             | Open                                                                                                                                                                                                                                                                                  |

### QA-004: An internal demo page is open to anyone

| Field              | Details                                                                                                                                                                           |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Bug ID             | QA-004                                                                                                                                                                            |
| Title              | `/shared-copmonents-page` is publicly reachable                                                                                                                                   |
| Page               | `/en/shared-copmonents-page`, `/ar/shared-copmonents-page`                                                                                                                        |
| Category           | Functional                                                                                                                                                                        |
| Severity           | Low                                                                                                                                                                               |
| Priority           | P3                                                                                                                                                                                |
| Steps to Reproduce | Open `/en/shared-copmonents-page` without logging in                                                                                                                              |
| Expected Result    | A development-only page is not served in production (404)                                                                                                                         |
| Actual Result      | HTTP 200. It shows a roles and permissions mock-up inside the public header and footer. The folder name has a typo ("copmonents"). The build also pre-renders it for both locales |
| Evidence           | Tests `the internal demo page is not publicly reachable` on desktop and mobile (expected failures). Build output lists the route                                                  |
| Root Cause         | The page is part of the production route tree                                                                                                                                     |
| Suggested Fix      | Remove the page, or return `notFound()` outside development                                                                                                                       |
| Status             | Open                                                                                                                                                                              |

### QA-005: The jobs empty state logs a missing-translation error

| Field              | Details                                                                                                                                                                                                   |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Bug ID             | QA-005                                                                                                                                                                                                    |
| Title              | `MISSING_MESSAGE` console error every time the jobs list is empty                                                                                                                                         |
| Page               | `/jobs` (EN and AR)                                                                                                                                                                                       |
| Category           | Functional                                                                                                                                                                                                |
| Severity           | Low                                                                                                                                                                                                       |
| Priority           | P3                                                                                                                                                                                                        |
| Steps to Reproduce | Open `/en/jobs?search=qa-test-zzzz` and read the console                                                                                                                                                  |
| Expected Result    | No console errors                                                                                                                                                                                         |
| Actual Result      | `MISSING_MESSAGE: No Data (en)` (AR: `لا توجد بيانات`). The visible text is still correct                                                                                                                 |
| Evidence           | Test "the empty state does not log a missing translation (QA-005)" in `tests/e2e/features/jobs-public.spec.ts` (expected failure)                                                                         |
| Root Cause         | `src/features/jobs/components/candidate/JobsList.tsx` passes translated text to `EmptyDataState`'s `title` prop, which expects a translation key and translates it again. The other 8 callers are correct |
| Suggested Fix      | Pass `titleText` instead of `title` (or pass the key `jobsPage.empty-title`)                                                                                                                              |
| Status             | Open                                                                                                                                                                                                      |

### QA-006: Applying job filters drops filters in closed sections

| Field              | Details                                                                                                                                                                    |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Bug ID             | QA-006                                                                                                                                                                     |
| Title              | Active filters are lost when the user applies the filter form again                                                                                                        |
| Page               | `/jobs` (desktop sidebar and mobile dialog)                                                                                                                                |
| Category           | Functional                                                                                                                                                                 |
| Severity           | Medium                                                                                                                                                                     |
| Priority           | P1                                                                                                                                                                         |
| Steps to Reproduce | 1. Open Filters, open "Employment type", tick Part-Time, Apply. 2. Open Filters again. Without opening "Employment type", set a minimum salary. 3. Apply                   |
| Expected Result    | Results are filtered by Part-Time **and** the salary                                                                                                                       |
| Actual Result      | The URL and the results only keep the salary. Part-Time is silently removed                                                                                                |
| Evidence           | Reproduced by hand with Playwright MCP. Test "applying filters keeps filters set in closed sections (QA-006)" (expected failure, desktop and mobile)                       |
| Root Cause         | `FilterAccordion.tsx` renders the checkboxes only while the section is open (`isOpen && …`). The filter is a native GET form, so closed sections' inputs are not submitted |
| Suggested Fix      | Keep the checkbox inputs mounted and hide them with CSS, or render hidden inputs for the selected values when a section is closed                                          |
| Status             | Fixed, retested (closed sections now submit hidden inputs for their selected values)                                                                                       |

### QA-007: Job meta descriptions contain a literal `&nbsp;`

| Field              | Details                                                                      |
| ------------------ | ---------------------------------------------------------------------------- |
| Bug ID             | QA-007                                                                       |
| Title              | Job meta description shows HTML entities as text                             |
| Page               | `/jobs/[slug]`                                                               |
| Category           | SEO                                                                          |
| Severity           | Low                                                                          |
| Priority           | P3                                                                           |
| Steps to Reproduce | View the source of `/en/jobs/339` and read `<meta name="description">`       |
| Expected Result    | Plain text, with `&nbsp;` turned into a space                                |
| Actual Result      | `content="… &amp;nbsp;…"`, so search results and link previews show "&nbsp;" |
| Evidence           | Raw HTML checked with curl on 2026-11-29                                     |
| Root Cause         | The description strips HTML tags but does not decode entities                |
| Suggested Fix      | Decode HTML entities (or replace `&nbsp;`) after stripping tags              |
| Status             | Open                                                                         |

### QA-008: Logging in from "Apply Now" does not return the user to the job

| Field              | Details                                                                                                                                  |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Bug ID             | QA-008                                                                                                                                   |
| Title              | The login link in the apply dialog has no `callbackUrl`                                                                                  |
| Page               | `/jobs/[slug]` → Apply Now (logged out)                                                                                                  |
| Category           | Functional                                                                                                                               |
| Severity           | Medium                                                                                                                                   |
| Priority           | P1                                                                                                                                       |
| Steps to Reproduce | 1. Log out. 2. Open any job. 3. Click Apply Now, then Login in the dialog. 4. Log in                                                     |
| Expected Result    | After login the candidate is back on the job page, ready to apply                                                                        |
| Actual Result      | The link goes to `/en/auth/candidate/login` with no `callbackUrl`, so the candidate lands on the home page and has to find the job again |
| Evidence           | Test "logging in from Apply Now returns to the job (QA-008)" (expected failure, desktop and mobile)                                      |
| Root Cause         | The dialog's Login link does not pass the current path. The login page already supports `callbackUrl`                                    |
| Suggested Fix      | Link to `/auth/candidate/login?callbackUrl=<current path>` (check the Save button's dialog too)                                          |
| Status             | Fixed, retested (the login dialog passes the current page as callbackUrl; also covers the Save button)                                   |

### QA-009: Every public company profile returns a server error

| Field              | Details                                                                                                                                                          |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Bug ID             | QA-009                                                                                                                                                           |
| Title              | `/shared-company-profile/[id]` crashes for all companies                                                                                                         |
| Page               | `/shared-company-profile/[id]` (reached from "View Profile" on every job)                                                                                        |
| Category           | API                                                                                                                                                              |
| Severity           | High                                                                                                                                                             |
| Priority           | P0                                                                                                                                                               |
| Steps to Reproduce | Open any job, click View Profile. Or call `GET /api/user/companies/138`                                                                                          |
| Expected Result    | The company profile and its jobs                                                                                                                                 |
| Actual Result      | The page shows "500 Something went wrong". The backend returns HTTP 500 "Server Error" for **all 8 companies tested** (ids 69, 88, 105, 112, 124, 130, 133, 138) |
| Evidence           | Backend calls on 2026-11-29. Server log `[HTTP_500] Can not fetch Company profile`. Test "a company profile opens from a job (QA-009)" (expected failure)        |
| Root Cause         | Backend error in `GET user/companies/{id}` (Laravel). Needs the backend log                                                                                      |
| Suggested Fix      | Backend team to check the Laravel log for this endpoint                                                                                                          |
| Status             | Open                                                                                                                                                             |

### QA-010: The error page shows a technical message to users

| Field              | Details                                                                                                                                         |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Bug ID             | QA-010                                                                                                                                          |
| Title              | Server errors display Next.js's internal message                                                                                                |
| Page               | Any page that fails on the server (seen on `/shared-company-profile/[id]`)                                                                      |
| Category           | UI                                                                                                                                              |
| Severity           | Low                                                                                                                                             |
| Priority           | P2                                                                                                                                              |
| Steps to Reproduce | Open `/en/shared-company-profile/69`                                                                                                            |
| Expected Result    | A friendly, translated message                                                                                                                  |
| Actual Result      | "An error occurred in the Server Components render. The specific message is omitted in production builds…", in English. The page title is empty |
| Evidence           | Page text read with Playwright MCP                                                                                                              |
| Root Cause         | `RouteErrorFallback` shows `error.message`. In production, Next.js replaces server error messages with that sentence                            |
| Suggested Fix      | When the error has a `digest` (server error), show the translated generic description instead of `error.message`                                |
| Status             | Open                                                                                                                                            |

### QA-011: An unknown job shows a server error instead of "not found"

| Field              | Details                                                                                                                                                                                                                                                                                                                                          |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Bug ID             | QA-011                                                                                                                                                                                                                                                                                                                                           |
| Title              | `/jobs/<unknown id>` returns HTTP 500                                                                                                                                                                                                                                                                                                            |
| Page               | `/jobs/[slug]`                                                                                                                                                                                                                                                                                                                                   |
| Category           | Functional                                                                                                                                                                                                                                                                                                                                       |
| Severity           | Medium                                                                                                                                                                                                                                                                                                                                           |
| Priority           | P2                                                                                                                                                                                                                                                                                                                                               |
| Steps to Reproduce | Open `/en/jobs/999999999` or `/en/jobs/abc`                                                                                                                                                                                                                                                                                                      |
| Expected Result    | A 404 "job not found" page (for example, an old shared link to a closed job)                                                                                                                                                                                                                                                                     |
| Actual Result      | HTTP 500 and the error page                                                                                                                                                                                                                                                                                                                      |
| Evidence           | curl on 2026-11-29. Test "an unknown job id shows not found, not a server error (QA-011)" (expected failure)                                                                                                                                                                                                                                     |
| Root Cause         | Backend answers HTTP 200 with the message "الوظيفة غير موجودة" and no data (same pattern as QA-002). The page only maps 404 and some other statuses to friendly states The server log shows the page then fails with `TypeError: Cannot read properties of undefined (reading 'education_level')`, because it reads job fields from missing data |
| Suggested Fix      | Backend: return 404. Frontend: call `notFound()` when the job data is missing, whatever the status                                                                                                                                                                                                                                               |
| Status             | Open                                                                                                                                                                                                                                                                                                                                             |

### QA-012: Phone fields log an E.164 warning on load

| Field              | Details                                                                                                                                                                                                                                   |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Bug ID             | QA-012                                                                                                                                                                                                                                    |
| Title              | Saved phone numbers are passed to the phone input without the country code                                                                                                                                                                |
| Page               | `/candidate/settings/basic-info`, `/company/account-settings/basic-info`, `/company/complete-account`                                                                                                                                     |
| Category           | Functional                                                                                                                                                                                                                                |
| Severity           | Low                                                                                                                                                                                                                                       |
| Priority           | P3                                                                                                                                                                                                                                        |
| Steps to Reproduce | Log in and open one of the pages. Read the console                                                                                                                                                                                        |
| Expected Result    | No warning; the field gets an E.164 value such as +201012345675                                                                                                                                                                           |
| Actual Result      | `[react-phone-number-input] Expected the initial value to be a E.164 phone number. Got 1012345675`. The field still shows +20 and the number. Not verified: whether a saved number with another country code is shown with the right flag |
| Evidence           | Page sweep `tests/e2e/features/private-pages.spec.ts` (console errors on these 3 pages). Screenshot of the field checked by hand                                                                                                          |
| Root Cause         | The form's default value uses the national number only, not `phone_code + phone`                                                                                                                                                          |
| Suggested Fix      | Build the default value as `${phone_code}${phone}` before passing it to the phone input                                                                                                                                                   |
| Status             | Open                                                                                                                                                                                                                                      |

### QA-013: The company profile page requests a broken URL

| Field              | Details                                                                                                                                                                           |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Bug ID             | QA-013                                                                                                                                                                            |
| Title              | `/company/company-profile` fetches `/enundefined` and `/en/enundefined`                                                                                                           |
| Page               | `/company/company-profile`                                                                                                                                                        |
| Category           | Functional                                                                                                                                                                        |
| Severity           | Low                                                                                                                                                                               |
| Priority           | P3                                                                                                                                                                                |
| Steps to Reproduce | Log in as a company user, open the company profile, watch the network panel                                                                                                       |
| Expected Result    | No requests to undefined paths                                                                                                                                                    |
| Actual Result      | A Next.js prefetch to `/enundefined?_rsc=…` and a request to `/en/enundefined` (404). The second stays pending for more than 10 seconds, so the page never reaches "network idle" |
| Evidence           | Request capture with Playwright on 2026-11-29. The page sweep test timed out waiting for network idle                                                                             |
| Root Cause         | Not located. Some route is built from the locale and an undefined value (`${locale}${undefined}`). It is not in any rendered link and not in an explicit `prefetch()` call        |
| Suggested Fix      | Find the value that is undefined (a link or router call on this page or its layout) and guard it                                                                                  |
| Status             | Open                                                                                                                                                                              |

### QA-014: Adding a member with an undeliverable email shows "Server Error"

| Field              | Details                                                                                                                                     |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Bug ID             | QA-014                                                                                                                                      |
| Title              | Backend answers HTTP 500 when the invite email cannot be sent                                                                               |
| Page               | `/company/users` → Add New Member (and `POST company/company-admins`)                                                                       |
| Category           | API                                                                                                                                         |
| Severity           | Medium                                                                                                                                      |
| Priority           | P2                                                                                                                                          |
| Steps to Reproduce | Add a member with a valid-looking email on a domain that does not receive mail (for example `@example.com`, or a typo such as `@gmial.con`) |
| Expected Result    | A clear validation message, or the member is created and the email failure is handled                                                       |
| Actual Result      | HTTP 500 "Server Error" toast. No member is created. The same payload with a deliverable address returns 201                                |
| Evidence           | Compared by API on 2026-11-29: same data, example.com → 500, mail.tm address → 201. Empty or filled display role made no difference         |
| Root Cause         | Backend sends the invite email inside the request and does not catch the mail error                                                         |
| Suggested Fix      | Backend: queue the email or catch the failure; validate the email domain (MX) and return 422 with a message                                 |
| Status             | Open                                                                                                                                        |

### QA-015: Dropdown buttons have no accessible name

| Field              | Details                                                                                                                                                            |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Bug ID             | QA-015                                                                                                                                                             |
| Title              | Select triggers are announced as "button" by screen readers (axe: critical)                                                                                        |
| Page               | Home and jobs search (`#location`, `#domain`, `#category`), candidate register (`#city`), candidate profile, job management (`#jobType`), post job (`#add-salary`) |
| Category           | UI                                                                                                                                                                 |
| Severity           | Medium                                                                                                                                                             |
| Priority           | P1                                                                                                                                                                 |
| Steps to Reproduce | Run axe (WCAG 2.1 A/AA) on the home page, or use a screen reader on the search dropdowns                                                                           |
| Expected Result    | Each dropdown has a name such as "Country"                                                                                                                         |
| Actual Result      | axe rule `button-name` (critical): 13 elements on 7 of 19 scanned pages                                                                                            |
| Evidence           | `tests/accessibility/axe.spec.ts` (critical violations). Raw results in `test-results/a11y/`                                                                       |
| Root Cause         | The shared select/combobox trigger is not linked to a label and has no aria-label; the placeholder text is not exposed as its name                                 |
| Suggested Fix      | Pass `aria-label` (or `aria-labelledby` to the field label) through the shared select component                                                                    |
| Status             | Open                                                                                                                                                               |

### QA-016: The full API collection is publicly downloadable

| Field              | Details                                                                                                                                                                                                 |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Bug ID             | QA-016                                                                                                                                                                                                  |
| Title              | `public/Joocare.postman_collection.json` is served to anyone                                                                                                                                            |
| Page               | `/Joocare.postman_collection.json`                                                                                                                                                                      |
| Category           | Security                                                                                                                                                                                                |
| Severity           | Medium                                                                                                                                                                                                  |
| Priority           | P1                                                                                                                                                                                                      |
| Steps to Reproduce | Open `https://<site>/Joocare.postman_collection.json` without logging in                                                                                                                                |
| Expected Result    | 404. Internal API documentation is not published with the website                                                                                                                                       |
| Actual Result      | HTTP 200, 213 KB: 121 backend requests with their parameters, 9 placeholder passwords and 20 example email addresses (some on gmail.com, possibly real people). Values were not copied into this report |
| Evidence           | curl on 2026-11-29: same bytes as the file in public/                                                                                                                                                   |
| Root Cause         | The file sits in `public/`, and everything there is served as-is                                                                                                                                        |
| Suggested Fix      | Remove it from `public/` (the collection already lives in `docs/postman-collection-joocare/`). Check whether any listed email belongs to a real person. Also review `public/cv.pdf`                     |
| Status             | Fixed, retested (file moved to docs/; no longer served)                                                                                                                                                 |

### QA-017: Canonical URLs on /jobs and /faq point to the admin domain

| Field              | Details                                                                                                                                                                                |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Bug ID             | QA-017                                                                                                                                                                                 |
| Title              | Canonical, Open Graph and structured-data URLs use the backend host                                                                                                                    |
| Page               | `/jobs`, `/faq`                                                                                                                                                                        |
| Category           | SEO                                                                                                                                                                                    |
| Severity           | High                                                                                                                                                                                   |
| Priority           | P1                                                                                                                                                                                     |
| Steps to Reproduce | View the source of `/en/jobs` and read `<link rel="canonical">`                                                                                                                        |
| Expected Result    | `https://www.joocare.cloud/en/jobs`                                                                                                                                                    |
| Actual Result      | `https://admin.joocare.cloud/en/jobs`. Search engines are told the real page is on the admin domain, so the public pages may be dropped from results. Job details use the right domain |
| Evidence           | `tests/ui/performance-seo.spec.ts` (SEO-01 results in `test-results/seo/`)                                                                                                             |
| Root Cause         | `getSiteOrigin()` in `src/features/jobs/utils.ts` and `src/features/faq/utils.ts` is built from the backend API URL instead of `getSiteBaseUrl()` (`NEXT_PUBLIC_SITE_URL`)             |
| Suggested Fix      | Use `getSiteBaseUrl()` in both helpers (job details already does)                                                                                                                      |
| Status             | Fixed, retested (both helpers use getSiteBaseUrl)                                                                                                                                      |

### QA-018: robots.txt, sitemap.xml and favicon.ico return a server error

| Field              | Details                                                                                                                                                                                          |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Bug ID             | QA-018                                                                                                                                                                                           |
| Title              | Any root-level file not in public/ returns HTTP 500                                                                                                                                              |
| Page               | `/robots.txt`, `/sitemap.xml`, `/favicon.ico`, any `/<name>.<ext>`                                                                                                                               |
| Category           | SEO                                                                                                                                                                                              |
| Severity           | High                                                                                                                                                                                             |
| Priority           | P1                                                                                                                                                                                               |
| Steps to Reproduce | Request `/robots.txt` or `/favicon.ico`                                                                                                                                                          |
| Expected Result    | robots.txt and sitemap.xml are served; unknown files return 404                                                                                                                                  |
| Actual Result      | HTTP 500. The server log shows `Page changed from static to dynamic at runtime /robots.txt, reason: headers` (48 times during testing, 21 of them for favicon.ico, which every browser requests) |
| Evidence           | curl on 2026-11-29, server log, SEO-02 tests                                                                                                                                                     |
| Root Cause         | The project has no `app/robots.ts`, `app/sitemap.ts` or favicon file. These paths fall into the `[locale]` segment, whose layout reads headers, and render fails                                 |
| Suggested Fix      | Add `app/robots.ts` and `app/sitemap.ts` (and a favicon), and have the `[locale]` layout call `notFound()` for unsupported locales before reading headers                                        |
| Status             | Partly fixed, retested: robots.txt, sitemap.xml and favicon.ico return 200. Other unknown root files (for example /qa-test-anything.txt) still return 500                                        |

### QA-019: /for-employers downloads about 9 MB of animated GIFs

| Field              | Details                                                                                                                                    |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Bug ID             | QA-019                                                                                                                                     |
| Title              | Three "hiring steps" GIFs of 1.5, 2.9 and 4.9 MB shown at 256 px                                                                           |
| Page               | `/for-employers`                                                                                                                           |
| Category           | Performance                                                                                                                                |
| Severity           | Medium                                                                                                                                     |
| Priority           | P2                                                                                                                                         |
| Steps to Reproduce | Open /en/for-employers and scroll down with the network panel open                                                                         |
| Expected Result    | Images sized for 256 px (tens of KB), or a short video                                                                                     |
| Actual Result      | About 10 MB transferred for the page (others: 0.7 to 0.8 MB). The lab load time was fine only because the server is local                  |
| Evidence           | `tests/ui/performance-seo.spec.ts` (PERF results in `test-results/perf/`). Files under `admin.joocare.cloud/storage/uploads/hiring_steps/` |
| Root Cause         | Content uploaded as large animated GIFs. Next.js does not resize animated GIFs                                                             |
| Suggested Fix      | Re-upload as small MP4/WebM loops or static images; lazy-load them; optionally limit upload size in the admin panel                        |
| Status             | Open                                                                                                                                       |

### QA-020: Most public pages share one title and have no canonical or hreflang

| Field              | Details                                                                                                                                                         |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Bug ID             | QA-020                                                                                                                                                          |
| Title              | Missing per-page metadata on public pages                                                                                                                       |
| Page               | `/`, `/about`, `/contact`, `/for-employers`, `/privacy-policy`, `/terms-conditions` (EN and AR)                                                                 |
| Category           | SEO                                                                                                                                                             |
| Severity           | Medium                                                                                                                                                          |
| Priority           | P2                                                                                                                                                              |
| Steps to Reproduce | View the source of these pages                                                                                                                                  |
| Expected Result    | A specific title, a canonical URL and hreflang alternates for en and ar on each page                                                                            |
| Actual Result      | All use "Joocare - Find the best healthcare jobs", no canonical, no hreflang. Only `/jobs`, `/faq` and job details have them. Auth pages also have no `noindex` |
| Evidence           | SEO-01 and SEO-03 tests, results in `test-results/seo/`                                                                                                         |
| Root Cause         | These pages do not export `generateMetadata` (6 of 62 pages do)                                                                                                 |
| Suggested Fix      | Add `generateMetadata` with title, canonical and `alternates.languages`; add `robots: { index: false }` to auth pages                                           |
| Status             | Open                                                                                                                                                            |

### QA-021: Heading structure is broken on several public pages

| Field              | Details                                                                                 |
| ------------------ | --------------------------------------------------------------------------------------- |
| Bug ID             | QA-021                                                                                  |
| Title              | Pages without an h1, or with two                                                        |
| Page               | `/jobs` (no h1), `/contact` (no h1, starts at h3), `/faq` (two h1), job details (no h1) |
| Category           | UI                                                                                      |
| Severity           | Low                                                                                     |
| Priority           | P3                                                                                      |
| Steps to Reproduce | Count h1 elements on each page                                                          |
| Expected Result    | Exactly one h1 that names the page                                                      |
| Actual Result      | See the page list                                                                       |
| Evidence           | A11Y-04 tests in `tests/accessibility/axe.spec.ts`                                      |
| Root Cause         | Page titles are rendered as h6/h4 or with two h1 elements                               |
| Suggested Fix      | Render one h1 per page (it can keep its current visual style)                           |
| Status             | Open                                                                                    |

### QA-025: A job with the title "Other" can never be posted

| Field              | Details                                                                                                                                            |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Bug ID             | QA-025                                                                                                                                             |
| Title              | Skills section is hidden for "Other" job titles, but the server requires skills                                                                    |
| Page               | `/company/post-job` step 2                                                                                                                         |
| Category           | Functional                                                                                                                                         |
| Severity           | High                                                                                                                                               |
| Priority           | P1                                                                                                                                                 |
| Steps to Reproduce | 1. Post a job. 2. In step 1 choose Job Title "Other" and type a custom title. 3. Complete step 1 and fill the description in step 2. 4. Click Next |
| Expected Result    | A skills field is shown, or the server accepts the step without skills                                                                             |
| Actual Result      | No skills field on the page, and the server answers "Skills are required". The recruiter is stuck on step 2                                        |
| Evidence           | Reproduced by hand with Playwright MCP on 2026-11-29                                                                                               |
| Root Cause         | `JobPostStepTwo.tsx:44`: `showSkills = jobTitle && jobTitle !== OTHER_OPTION_VALUE`                                                                |
| Suggested Fix      | Show the skills field for "Other" titles too (free search instead of recommendations), or make skills optional on the server for custom titles     |
| Status             | Open                                                                                                                                               |

### QA-023: A field marked "(Optional)" is required by the server

| Field              | Details                                                                                                    |
| ------------------ | ---------------------------------------------------------------------------------------------------------- |
| Bug ID             | QA-023                                                                                                     |
| Title              | "Mandatory Certifications (Optional)" is rejected when empty                                               |
| Page               | `/company/post-job` step 1                                                                                 |
| Category           | Functional                                                                                                 |
| Severity           | Medium                                                                                                     |
| Priority           | P2                                                                                                         |
| Steps to Reproduce | Fill every step 1 field except Mandatory Certifications and click Next                                     |
| Expected Result    | Step 1 saves, as the label says the field is optional                                                      |
| Actual Result      | Toast "Mandatory certifications are required"; the form passes its own validation                          |
| Evidence           | Reproduced by hand on 2026-11-29. Also seen through the API (step one returns 422 without certifications)  |
| Root Cause         | The frontend schema and label treat the field as optional; the backend requires it                         |
| Suggested Fix      | Agree on one rule: either drop "(Optional)" and validate it in the form, or make it optional on the server |
| Status             | Open                                                                                                       |

### QA-026: Pausing a job does not update the job page

| Field              | Details                                                                                                                               |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------- |
| Bug ID             | QA-026                                                                                                                                |
| Title              | After Pause the page still shows "Open" and the Pause/Close buttons until reload                                                      |
| Page               | `/company/job/[slug]`                                                                                                                 |
| Category           | Functional                                                                                                                            |
| Severity           | Medium                                                                                                                                |
| Priority           | P2                                                                                                                                    |
| Steps to Reproduce | 1. Open an open job. 2. Click Pause and confirm                                                                                       |
| Expected Result    | Status becomes "Paused" and the Resume button appears (as it does after Close and Resume)                                             |
| Actual Result      | Toast "Job status updated successfully" but the page keeps "Open" with Pause/Close. After reload it shows "Paused" with Resume/Delete |
| Evidence           | Reproduced twice by hand on 2026-11-29; backend status checked by API                                                                 |
| Root Cause         | The pause mutation probably does not invalidate or update the job query (close and resume do)                                         |
| Suggested Fix      | Invalidate the job details query after the pause mutation, like the close mutation                                                    |
| Status             | Open                                                                                                                                  |

### QA-027: "Create Project" from a candidate does not add the candidate

| Field              | Details                                                                                                                                                                         |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Bug ID             | QA-027                                                                                                                                                                          |
| Title              | Creating a project from a candidate's actions menu creates an empty project                                                                                                     |
| Page               | `/company/talent-database` → candidate actions → Create Project (also job pipeline tabs)                                                                                        |
| Category           | Functional                                                                                                                                                                      |
| Severity           | Medium                                                                                                                                                                          |
| Priority           | P2                                                                                                                                                                              |
| Steps to Reproduce | 1. Talent Database → Search. 2. Actions for a candidate → Create Project. 3. Enter a name and create. 4. Open the project                                                       |
| Expected Result    | The project contains that candidate (as with "Link to Project")                                                                                                                 |
| Actual Result      | "No candidates in this project yet." The candidate has to be linked again                                                                                                       |
| Evidence           | Reproduced on 2026-11-29 (project created, then linked by hand)                                                                                                                 |
| Root Cause         | `useCandidateProjectActions.ts`: `createProject` only creates the project and ignores `action.candidate`; `linkProjects` does assign the candidate                              |
| Suggested Fix      | After creating, assign the candidate to the new project (needs the created project id from the API). If an empty project is intended, move the action out of the candidate menu |
| Status             | Open                                                                                                                                                                            |

### QA-028: Chat does not update in real time

| Field              | Details                                                                                                                                                                                               |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Bug ID             | QA-028                                                                                                                                                                                                |
| Title              | New messages appear for the other person only after a reload                                                                                                                                          |
| Page               | `/company/chat`, `/candidate/chat`                                                                                                                                                                    |
| Category           | Functional                                                                                                                                                                                            |
| Severity           | Medium                                                                                                                                                                                                |
| Priority           | P2                                                                                                                                                                                                    |
| Steps to Reproduce | 1. Company opens a conversation. 2. Candidate sends a message. 3. Watch the company page without reloading                                                                                            |
| Expected Result    | The message appears within a few seconds                                                                                                                                                              |
| Actual Result      | Not shown after 70 seconds; shown after reload. Sending and receiving work (201, message stored, unread badge on reload)                                                                              |
| Evidence           | Two browsers on 2026-11-29 (company watcher + candidate sender)                                                                                                                                       |
| Root Cause         | No polling on chat queries. Firebase foreground pushes only invalidate the notifications list (`HeaderActionsButtons.tsx:85`), not conversations or messages. Push also needs notification permission |
| Suggested Fix      | Invalidate the chat queries when a chat push arrives, and add a short refetchInterval while a conversation is open as a fallback                                                                      |
| Status             | Open                                                                                                                                                                                                  |

### QA-022: Arabic job page title contains an English word

| Field              | Details                                                                                      |
| ------------------ | -------------------------------------------------------------------------------------------- | --------- |
| Bug ID             | QA-022                                                                                       |
| Title              | "at" is hardcoded in the job details title                                                   |
| Page               | `/ar/jobs/[slug]`                                                                            |
| Category           | UI                                                                                           |
| Severity           | Low                                                                                          |
| Priority           | P3                                                                                           |
| Steps to Reproduce | Open any job in Arabic and read the browser tab title                                        |
| Expected Result    | A fully Arabic title, e.g. "استشاري أول، التخدير لدى ..."                                    |
| Actual Result      | "استشاري أول، التخدير at samira's companyyy                                                  | Joocare"  |
| Evidence           | Seen with Playwright MCP on 2026-11-29                                                       |
| Root Cause         | `src/app/[locale]/(shared-layout)/jobs/[slug]/page.tsx:108`: ``${jobTitle} at ${companyName} | Joocare`` |
| Suggested Fix      | Move the title pattern to the translation files                                              |
| Status             | Open                                                                                         |

### QA-024: Post job shows a raw translation key

| Field              | Details                                                                                                     |
| ------------------ | ----------------------------------------------------------------------------------------------------------- |
| Bug ID             | QA-024                                                                                                      |
| Title              | `companyPage.postJob.questions.limit-helper` is displayed instead of text                                   |
| Page               | `/company/post-job` step 2 (Questions)                                                                      |
| Category           | UI                                                                                                          |
| Severity           | Low                                                                                                         |
| Priority           | P3                                                                                                          |
| Steps to Reproduce | Reach step 2 of Post a Job and look under "Questions"                                                       |
| Expected Result    | A helper sentence about the question limit                                                                  |
| Actual Result      | The key itself is shown; 4 MISSING_MESSAGE console errors per visit                                         |
| Evidence           | Screenshot and console log on 2026-11-29                                                                    |
| Root Cause         | `ScreeningQuestionsSection.tsx:44` uses `t('limit-helper')`; the key is missing in both en.json and ar.json |
| Suggested Fix      | Add the key to both translation files                                                                       |
| Status             | Open                                                                                                        |

### QA-029: Pagination shown for a single page

| Field              | Details                                                                              |
| ------------------ | ------------------------------------------------------------------------------------ |
| Bug ID             | QA-029                                                                               |
| Title              | Lists show pagination when everything fits on one page                               |
| Page               | `/hiring-manager/[id]` (1 candidate), assessment Review step (2 questions)           |
| Category           | UI                                                                                   |
| Severity           | Low                                                                                  |
| Priority           | P3                                                                                   |
| Steps to Reproduce | Open a shared project with one candidate, or review an assessment with two questions |
| Expected Result    | No pagination (project rule: only when total > page size)                            |
| Actual Result      | "Show 1 - 1 from 1" with Previous/Page 1/Next                                        |
| Evidence           | Seen on 2026-11-29                                                                   |
| Root Cause         | These lists render the pagination component without the total > pageSize check       |
| Suggested Fix      | Apply the same check as the other lists                                              |
| Status             | Open                                                                                 |

## 2. Possible issues (not confirmed as bugs)

These need a product decision or more testing.

| ID   | Finding                                                                                                                                                                                                                                                                                                                                            | Why it is not confirmed yet                                                                                       | Planned check                                                                                       |
| ---- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| P-01 | `recruiters-stats` returns recruiter names and job counts to **all** company roles, including branding specialist and hiring manager. The UI only shows the Recruiter Activity page to the recruitment manager and admin                                                                                                                           | The same service also feeds a recruiter dropdown, so it may be intended                                           | Ask the team. Check which pages call it                                                             |
| P-02 | Backend `jobs` returns 200 for the admin role, but the UI hides the job pages from admins                                                                                                                                                                                                                                                          | May be intended (the admin may need job data)                                                                     | Ask the team                                                                                        |
| P-03 | The backend has a role `super_amin` ("Super amin"), probably a typo for `super_admin`. The frontend does not know this role and treats it as unknown                                                                                                                                                                                               | Needs the team to confirm the intended name                                                                       | Ask the team                                                                                        |
| P-04 | The "invalid link" page for `/hiring-manager/[id]` shows a **Logout** button to a visitor who is not logged in                                                                                                                                                                                                                                     | Seen in the page text only. Not checked visually                                                                  | Screenshot in step 6                                                                                |
| P-05 | `debug: true` is set for NextAuth in all environments                                                                                                                                                                                                                                                                                              | Build logs print `DEBUG_ENABLED` warnings. Effect on production logs not measured                                 | Check server logs in step 10                                                                        |
| P-06 | Confirmed, see QA-018                                                                                                                                                                                                                                                                                                                              |                                                                                                                   |                                                                                                     |
| P-07 | Login password field has no `autocomplete` attribute (browser hint). Not flagged by axe                                                                                                                                                                                                                                                            | Minor                                                                                                             | None                                                                                                |
| P-08 | The company access matrix treats a missing `companyRole` as full access (documented in code as a transition rule)                                                                                                                                                                                                                                  | Depends on QA-003 and on how old sessions are handled                                                             | Revisit after QA-003                                                                                |
| P-09 | Confirmed, see QA-021                                                                                                                                                                                                                                                                                                                              |                                                                                                                   |                                                                                                     |
| P-10 | Confirmed, see QA-020                                                                                                                                                                                                                                                                                                                              |                                                                                                                   |                                                                                                     |
| P-11 | The salary filter accepts a minimum higher than the maximum with no message (shows the empty state)                                                                                                                                                                                                                                                | Minor UX, may be acceptable                                                                                       | Ask the team                                                                                        |
| P-12 | Filter URLs carry empty parameters (`search=&country=&min_salary=`)                                                                                                                                                                                                                                                                                | Cosmetic                                                                                                          | None                                                                                                |
| P-13 | Radix warns "Missing Description or aria-describedby" for the filter dialog                                                                                                                                                                                                                                                                        | Accessibility topic                                                                                               | Step 9                                                                                              |
| P-14 | Keyword search matches more than job titles ("Nurse" returns "HR Executive")                                                                                                                                                                                                                                                                       | Probably matches descriptions or categories. Not confirmed as wrong                                               | Ask the team what search should cover                                                               |
| P-15 | The test backend rate-limits to **60 requests per minute per IP** (`x-ratelimit-limit: 60`, then HTTP 429 with `retry-after`). Server-side rendering calls the backend from the Next.js server, so all visitors share that server's quota. During a parallel test run, public pages (`/ar/faq`, `/ar/jobs`) rendered errors when the quota ran out | Production limits and IP allow-lists are unknown. The team already tracks 429s in `docs/request-caching-audit.md` | Ask the backend team: is the Next.js server IP exempt in production, or is the client IP forwarded? |
| P-16 | The backend lets a job be published (step 3, `status=open`) after step 2 failed, so a job can go public with no description or skills                                                                                                                                                                                                              | Found while creating test jobs by API. The UI may prevent it                                                      | Ask the backend team                                                                                |
| P-17 | `/hiring-manager/[id]` and the invite flow with a real token were not tested (needs a project assigned to a hiring manager)                                                                                                                                                                                                                        | Blocked                                                                                                           | Test when an invite link is available                                                               |
| P-18 | Demo request: the API answers "Success", but no confirmation email reached the sender                                                                                                                                                                                                                                                              | May not be a feature                                                                                              | Ask the team                                                                                        |
| P-19 | The "Add to project" picker shows "# candidates" (a deliberate placeholder) although the projects API returns `users` and `remaining_users_count`                                                                                                                                                                                                  | Placeholder noted in the code                                                                                     | Compute the count from the API data                                                                 |
| P-20 | A shared project cannot be deleted in the UI, but `DELETE company/projects/{id}` deletes it                                                                                                                                                                                                                                                        | The rule exists only in the frontend                                                                              | Ask the backend team to enforce it                                                                  |
| P-21 | The hiring-manager review link carries a Sanctum-style token (`id                                                                                                                                                                                                                                                                                  | secret`) in the URL; the page then keeps it in browser storage                                                    | If it is a full account token, a forwarded email gives access to the account                        | Ask the backend team about the token scope and expiry |
| P-22 | Assessment results show the submission time in UTC ("01:33 PM" for 15:33 local), while chat shows local time                                                                                                                                                                                                                                       | Seen once                                                                                                         | Check the results date formatting                                                                   |
| P-23 | The assessment builder lists questions newest first, the review step oldest first; "1 candidates selected" uses the plural                                                                                                                                                                                                                         | Minor UX                                                                                                          | None                                                                                                |
| P-24 | Assigning an assessment created no in-app notification for the candidate (notifications list empty); the email was not checked (real inbox)                                                                                                                                                                                                        | Push and email may be the intended channels                                                                       | Ask the team                                                                                        |
| P-25 | LinkedIn profile images return 403 (their signed URLs expire), so avatars of LinkedIn sign-ups break over time                                                                                                                                                                                                                                     | Seen in the candidate picker                                                                                      | Store a copy of the image at sign-up                                                                |
| P-26 | Finishing assessment creation returns to the category without a success message                                                                                                                                                                                                                                                                    | Minor UX                                                                                                          | None                                                                                                |
| P-27 | Employer contact form: the label says "Company Name" but the error says "Name is required"                                                                                                                                                                                                                                                         | Minor wording                                                                                                     | None                                                                                                |

## 3. Accessibility findings (axe, WCAG 2.1 A and AA, 19 pages)

Impact levels come from axe. "critical" is filed as QA-015. The others are listed here for review; none was fixed.

| Rule                        | Impact   | Pages | Elements | Where                                                                                      |
| --------------------------- | -------- | ----- | -------- | ------------------------------------------------------------------------------------------ |
| button-name                 | critical | 7     | 13       | Dropdown triggers (QA-015)                                                                 |
| label-content-name-mismatch | serious  | 8     | 13       | Login/register submit button, dashboard period buttons, icon buttons in the company header |
| list / listitem             | serious  | 5     | 17       | Pagination: `li` items not directly inside `ul` (shared `CustomPagination`)                |
| aria-prohibited-attr        | serious  | 2     | 3        | `aria-label` on disabled pagination links and a `cursor-not-allowed` element               |
| color-contrast              | serious  | 2     | 8        | Dashboard change badges (`bg-dashboard-delta-bg`), post-job step labels (`text-disabled`)  |
| svg-img-alt                 | serious  | 1     | 2        | Dashboard chart (`path[name="Nursing"]`)                                                   |

Keyboard checks passed: the login form can be completed with Tab and shows a focus indicator; the filter dialog closes with Escape and returns focus to its button.

## 4. Performance measurements (lab)

Measured with Playwright on a local production build, desktop Chromium, no network throttling. Real-user numbers on mobile networks will be slower. Lighthouse was not run (it is not installed; installing it needs approval).

| Page              | TTFB ms | LCP ms | CLS   | Requests | Transfer KB    |
| ----------------- | ------- | ------ | ----- | -------- | -------------- |
| /en               | 22      | 268    | 0.009 | 102      | 796            |
| /ar               | 16      | 476    | 0.003 | 102      | 811            |
| /en/jobs          | 769     | 980    | 0.004 | 83       | 725            |
| /en/jobs/339      | 42      | 476    | 0.004 | 98       | 353            |
| /en/for-employers | 322     | 628    | 0.004 | 68       | 10057 (QA-019) |
| /en/about         | 10      | 300    | 0.004 | 75       | 820            |
| /en/contact       | 26      | 324    | 0.011 | 75       | 797            |

No page made the same GET request twice on load. `/en/jobs` has the slowest first byte because it waits for the backend during server rendering.

## 5. Behavior verified as correct

- Language switch keeps the page and the search query, switches lang/dir, remembers the choice (`/` → `/ar`), works on job details in both directions.
- Demo request (employer side of /contact): all validation messages, country → city cascade, real send ("Success").
- Post a job from the UI: step 1 validation (including "Other" extra fields), step 2 description and skills, step 3 preview, publish ("Congratulations!"), listed in Job Management, public, Pause / Close / Resume / Delete with confirmations, removed from the public site.
- Projects: create from a candidate, rename (Save disabled when empty), link a candidate, share with a hiring manager (Submit disabled until chosen), review email delivered with a token link, hiring manager page (token removed from URL), Shortlist reflected on the company side, close and reopen.
- Assessments: create category (validation messages), create assessment (score and duration validation), add and edit Yes/No questions (total 100%), review, assign to a candidate, candidate takes it (Passed, 100), company results page shows it.
- Chat: company → candidate and candidate → company messages are delivered (201) and shown after reload, with an unread badge.
- Candidate (14) and company (17) pages load for their roles without page errors or failed requests, apart from QA-012 and QA-013.
- Full apply journey: a qa-test job is created and opened by API, the candidate applies through the UI with a CV ("Application submitted successfully", button becomes "Already Applied"), the application shows in My Applications and on the company side, then the job is deleted.
- Company users: add-member validation, add a member, find it in the list, delete it.
- Role-specific actions: "Post a Job" and the sidebar items match each company role.
- API: 15 lookup lists, public content, pagination fields, page past the end, `Accept-Language`, 401 without token and 200 with token on 15 authenticated endpoints, 422 on empty contact and demo forms.
- `/api/pdf-proxy` and `/api/download-cv` refuse outside hosts, `127.0.0.1`, `169.254.169.254` and `file://` (no SSRF found).
- No horizontal overflow at 375, 390, 430, 768, 1024, 1280, 1440 and 1920 px on public, candidate and company pages, in EN and AR; mobile menu works; layouts checked visually at 375 px.
- Public pages (home, about, contact, FAQ, for-employers, jobs, privacy, terms) load with HTTP 200 in EN and AR, with the right `lang` and `dir`, and no page errors, failed requests or broken images.
- All internal links on those pages resolve. Unknown routes return 404.
- Jobs: keyword search (URL and page title update), empty state, pagination (hidden for one page, scrolls to top), employment-type filter, on desktop and mobile.
- Home search opens the jobs list with the query.
- Job details opens from the list. Apply Now when logged out opens a sign-in dialog.
- Contact form: every validation message, the browser email check, and one real send ("Your message has been sent successfully.", form cleared).

- Logged-out users on protected pages are redirected to the right login with `callbackUrl`.
- External and protocol-relative `callbackUrl` values are ignored (no open redirect).
- The company role matrix is enforced by the page proxy for all 5 company roles in the pages tested.
- The backend rejects candidate tokens on company endpoints, company tokens on candidate endpoints, and fake, malformed or empty tokens (all 401). It returns 403 for roles without permission on `company-admins`, `roles`, `jobs` and `projects-list`.
- Login is rate limited (HTTP 429 "Too Many Attempts").
- The `/hiring-manager/[id]` page without a token shows an invalid-link message and makes no backend call.
