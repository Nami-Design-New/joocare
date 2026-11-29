# Project Discovery: Joo Care

- **Date:** 2026-11-29
- **Phase:** 1 (discovery and infrastructure audit)
- **Method:** code reading. No tests were run in this phase.

## 1. Stack and architecture

| Item           | Finding                                                                                                                                                             |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Framework      | Next.js 16.2.6 (Turbopack), App Router, React 19.2.3, TypeScript (strict)                                                                                           |
| Routing        | All pages under `src/app/[locale]/`. Locales `en` (default) and `ar` (RTL) via `next-intl`                                                                          |
| Middleware     | `src/proxy.ts`: i18n, auth redirects, candidate/employer role checks, company-role page checks                                                                      |
| Data           | TanStack Query (144 files use queries, 68 use mutations), `apiFetch` (`src/shared/lib/fetch-manager.ts`), Redux Toolkit, 6 server-action files                      |
| Forms          | React Hook Form + Zod: 84 forms, 50 schema files                                                                                                                    |
| Backend        | A separate Laravel API, not in this repo. Three base URLs: general (`/api`), candidate (`/api/user`), company (`/api/company`)                                      |
| Test backend   | `admin.joocare.cloud`, confirmed by the team as the **test** server. Tests may create data there, prefixed `qa-test-`, and must not change data they did not create |
| Other services | Firebase (push notifications, analytics), Google and LinkedIn OAuth, CKEditor, FilePond, react-pdf                                                                  |
| API contracts  | Postman collection in `docs/postman-collection-joocare/` (Company, User, General)                                                                                   |

### How `apiFetch` behaves (matters for API tests)

- It sends `Accept: application/json`, `Accept-Language: <locale>`, `X-Timezone` and `Authorization: Bearer <token>`.
- The status it reports can come from the body's `code` field or from a header, not only from the HTTP status. API tests must check both.
- A `401` on a request that carried a token fires the global `app:unauthorized` event, which `UnauthorizedSessionHandler` handles.

## 2. Pages and routes (62 pages, 6 API handlers)

| Area                | Access                                        | Pages                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ------------------- | --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Public (11)         | Anyone                                        | `/`, `/about`, `/contact`, `/faq`, `/for-employers`, `/jobs`, `/jobs/[slug]`, `/privacy-policy`, `/terms-conditions`, `/shared-company-profile/[slug]`, `/shared-copmonents-page`                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Auth (8)            | Logged-out users only                         | `/auth/candidate/login`, `/auth/candidate/register`, `/auth/employer/login`, `/auth/employer/register`, `/auth/employer/create-password`, `/auth/candidate/forget-password`, `/auth/employer/forget-password`, `/auth/new-password`                                                                                                                                                                                                                                                                                                                                                                                                  |
| Candidate (15)      | `authRole=candidate`                          | `profile`, `profile/additional-info`, `applications`, `assessment/[id]`, `build-cv`, `build-cv/create`, `chat`, `credentials/{certificates,licenses,qualifications}`, `cv-match-ats`, `ai-job-match`, `profile-insights`, `settings/{basic-info,change-password}`                                                                                                                                                                                                                                                                                                                                                                    |
| Company (27)        | `authRole=employer`, filtered by company role | `dashboard`, `dashboard/active-jobs`, `job-management`, `job/[slug]`, `job/candidates/[slug]`, `job/candidates/[slug]/filters`, `post-job`, `candidate-profile`, `talent-database`, `projects`, `projects/[projectId]`, `shared-projects/[projectId]`, `assessments`, `assessments/[categoryId]`, `assessments/[categoryId]/create`, `assessments/[categoryId]/[assessmentId]`, `assessments-results`, `assessments-results/[assessmentId]/[resultId]`, `chat`, `company-profile`, `complete-account`, `users`, `roles-and-permissions`, `recruiter-activity`, `account-settings/{basic-info,business-verification,change-password}` |
| Hiring manager (1)  | Not under a protected prefix                  | `/hiring-manager/[projectId]`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Next API routes (6) | n/a                                           | `api/auth/[...nextauth]`, `api/searches`, `api/og/job` (Open Graph image), `api/pdf-proxy` (host allow-list), `api/download-cv` (host allow-list), `api/deploy-hook` (HMAC-signed, starts a server deploy: **never called by tests**)                                                                                                                                                                                                                                                                                                                                                                                                |

## 3. Authentication and roles

- **NextAuth v4 with JWT sessions.**
  - Credentials providers: `candidate-credentials`, `employer-credentials`.
  - OAuth providers: `google-candidate`, `google-employer`, `linkedin-candidate`, `linkedin-employer`.
- **The backend token is stored in the session** (`session.accessToken`) and sent as a Bearer token.
- **Proxy rules (`src/proxy.ts`):**
  - A logged-out user on `/candidate/*` or `/company/*` is sent to the matching login page with `callbackUrl` set.
  - A logged-in user on `/auth/*` is sent to the safe `callbackUrl` or to their role's home.
  - A user on the other role's area is sent to their own home: candidate → `/`, employer → `/for-employers`.
  - An employer on `/` is sent to `/for-employers`. A candidate on `/for-employers` is sent to `/`.
  - Company pages are filtered by `companyRole`, using the table below.

| Company role        | Home            | Allowed pages                                                                                                                                                     |
| ------------------- | --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| recruitment_manager | dashboard       | all pages, all actions                                                                                                                                            |
| admin               | dashboard       | company-profile, dashboard, users, roles-and-permissions, recruiter-activity, account-settings                                                                    |
| recruiter           | dashboard       | company-profile, dashboard, job-management, job, post-job, candidate-profile, projects, shared-projects, assessments, assessments-results, chat, account-settings |
| branding_specialist | company-profile | company-profile, account-settings                                                                                                                                 |
| hiring_manager      | projects        | projects, shared-projects, account-settings                                                                                                                       |
| unknown role        | company-profile | company-profile, account-settings                                                                                                                                 |
| no role in session  | dashboard       | all pages (intended for sessions created before the role was stored)                                                                                              |

**Auth flows to test:** login, register (signs in with the token from the register call), OTP and email verification, forgot and reset password, employer create-password (link with a token), change password, email change and its verification, social login, logout, global 401 handling.

## 4. Backend endpoints used by the frontend (about 110 unique paths)

- **General:** `home`, `setting`, `about`, `faqs`, `privacy`, `terms`, `searches`, `contacts` (POST), `demo-requests` (POST), and the lookup lists: `countries`, `cities`, `categories`, `skills`, `job-titles`, `specialties`, `licenses`, `currencies`, `experiences`, `education-levels`, `domains`, `employer-types`, `organization-sizes`, `mandatory-certifications`.
- **Candidate (`/user`):**
  - Auth: `auth/{login,register,profile,update-profile,update-cv,delete-cv,social-login}`
  - Jobs and companies: `jobs`, `saved-jobs`, `applications`, `assessments`, `companies`
  - CV builder: `cv/*`
  - Credentials and profile data: `certifications`, `qualifications`, `user-licenses`, `user-skills`, `user-educations`, `user-experiences`, `preferences`, `profile-details`
  - Other: `conversations`, `messages`, `visits`
- **Company (`/company`):**
  - Auth: `auth/{register,login,logout,profile,set-my-password,update-email,verify-update-email}`
  - Jobs: multi-step create and update, `jobs/:id/status`, `applications`
  - Candidates: `candidates/{search,pinned,:id/pin}`
  - Projects: CRUD, assignment, `toggle-close`, `users`, and `hiring-manager/*`
  - Assessments: `assessments`, `assessment-categories`, `questions`, `question-templates`, `assessment-results`, `assessment-result-notes`
  - Team: `company-admins`, `roles`, `recruiters-stats`
  - Other: `conversations`, `messages`, `data/update-profile`
- **Shared auth (both roles):** `auth/{forgot-password,reset-password,verify-otp,email/verify,email/confirm}`

## 5. Main user journeys

1. A visitor browses and searches jobs, views a job and a company profile, and sends the contact or demo-request form.
2. A candidate registers and verifies by OTP, builds a profile, CV and credentials, applies to a job, takes an assessment, tracks applications and chats.
3. An employer registers, completes the account and business verification, posts a job (multi-step), reviews and filters candidates, pins them and works through projects.
4. An employer builds an assessment and its questions, assigns it, and reviews results and notes.
5. A company admin manages users and roles. Recruiter activity is tracked.
6. A hiring manager reviews a shared project.
7. Both roles can switch between EN and AR (RTL) and reset a password.

## 6. Testing infrastructure at discovery time

| Item                                                     | Status                                                                                                                                                              |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@playwright/test` 1.65.1, `@axe-core/playwright` 4.14.1 | Installed                                                                                                                                                           |
| `playwright.config.ts`                                   | Default scaffold: no `baseURL`, no `webServer`, desktop browsers only                                                                                               |
| Tests                                                    | Only the scaffold sample (`tests/example.spec.ts`, which targets playwright.dev). **No application tests existed**                                                  |
| `.gitignore`                                             | Already ignores the Playwright report, results and `.auth` folders, and `.env*`                                                                                     |
| `.github/workflows/playwright.yml`                       | Created by the Playwright init. The team removed workflows on purpose earlier (deploys run through the server webhook), so it was **deleted at the team's request** |
| Playwright MCP                                           | Configured for this project, but its tools did not load in the discovery session. Reconnect it with `/mcp`                                                          |
| Lint and type-check                                      | Not run during discovery                                                                                                                                            |

## 7. Local run check

- The backend is reachable: `GET /api/home` returned 200 in about 1.8s.
- `next dev` started from **Git Bash** (lowercase `d:\` path) failed with `Can't resolve 'tailwindcss' in 'd:\nami_projects'`. Started from **PowerShell** (`D:\`), Tailwind resolved and `/en` rendered with a 200 in 23.5s on the first compile.
- Both runs then crashed with "JavaScript heap out of memory": Turbopack left about 200 orphaned `postcss.js` worker processes holding about 9 GB of RAM.
- **Result (2026-11-29):** `npm run build` passed. Under `npm run start`, `/en` answered in 0.03s, and the infrastructure smoke run gave 8 passed and 4 skipped (company roles with no account). The company test account is `recruitment_manager`.
- **How to run:** use the production build (`npm run build`, then `npm run start`) from PowerShell, and close leftover `node.exe` processes from the project first.

## 8. Items to verify in later phases (not confirmed bugs)

1. **Unverified credentials token:** both credentials providers accept an `accessToken` field and create a session for that role without checking it. For an employer, that session has no `companyRole`, so the proxy allows every company page. The backend should still reject API calls with a fake token. Verify in Phase 5.
2. The `/api/auth/session` response includes the backend `accessToken`, so client JavaScript can read it. This is common with NextAuth, but it raises the impact of any XSS.
3. NextAuth `debug: true` is set unconditionally, including in production.
4. Only 6 of 62 pages export their own metadata. Layouts may cover the rest. Verify in Phase 8.
5. `/shared-copmonents-page` looks like an internal page that is publicly routable.
6. Confirm with the team whether `/hiring-manager/[projectId]` is meant to be public.
