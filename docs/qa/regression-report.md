# Regression Report

- **Date:** 2026-11-29
- **Scope:** the 5 fixes approved after the audit (QA-006, QA-008, QA-016, QA-017, QA-018)
- **Environment:** new production build on `localhost:3000`, test backend `admin.joocare.cloud`
- **Result:** 4 bugs fixed, 1 partly fixed. No regressions found in the affected areas.

## 1. Changes

| Bug    | File                                                                              | Change                                                                                                                                                                                                                                |
| ------ | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| QA-017 | `src/features/jobs/utils.ts`, `src/features/faq/utils.ts`                         | `getSiteOrigin()` now returns `getSiteBaseUrl()` (from `NEXT_PUBLIC_SITE_URL`) instead of the backend API host. Also corrects the company profile page, which uses the same helper                                                    |
| QA-018 | `src/app/robots.ts` (new), `src/app/sitemap.ts` (new), `public/favicon.ico` (new) | robots.txt allows the site and disallows `/api/`, auth, candidate and company areas, and points to the sitemap. The sitemap lists the 8 public pages in both languages with alternates. The favicon wraps the existing `tab-icon.png` |
| QA-016 | `public/Joocare.postman_collection.json` → `docs/Joocare.postman_collection.json` | Moved out of `public/`, so it is no longer served. The team keeps the file                                                                                                                                                            |
| QA-008 | `src/shared/components/modals/LoginAlertModal.tsx`                                | The Login button now opens `/auth/candidate/login?callbackUrl=<current page>`. Used by Apply Now and by the Save job button                                                                                                           |
| QA-006 | `src/features/jobs/components/candidate/FilterAccordion.tsx`                      | A closed section renders hidden inputs for its selected values, so the GET form keeps them                                                                                                                                            |

No new dependencies. No translation keys added or changed. No git commands were run.

## 2. Retest of the fixed bugs

| Bug                | Check                                                              | Result                                                                                                          |
| ------------------ | ------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------- |
| QA-017             | Canonical on `/en/jobs`, `/en/faq`, `/ar/jobs`                     | `https://www.joocare.cloud/...`. SEO-01 passes for `/en/jobs` and `/en/faq`                                     |
| QA-018             | `/robots.txt`, `/sitemap.xml`, `/favicon.ico`                      | 200 (`text/plain`, `application/xml`, `image/x-icon`). SEO-02 and the robots "disallow private areas" test pass |
| QA-018 (remaining) | `/qa-test-anything.txt`, `/Joocare.postman_collection.json`        | Still 500 instead of 404. **Still open:** unknown root-level files fall into `[locale]`                         |
| QA-016             | `/Joocare.postman_collection.json`                                 | No longer serves the file (now 500, see the line above)                                                         |
| QA-008             | Logged out → job → Apply Now → Login → log in                      | Lands back on the same job. Test passes on desktop and mobile; it now logs in end to end                        |
| QA-006             | Part-Time active → reopen filters → change only the salary → Apply | URL keeps `employment_types` and the salary. Test passes on desktop (sidebar) and mobile (dialog)               |

The two `test.fail()` markers for QA-006 and QA-008 were removed, so those tests now guard against the bugs coming back.

## 3. Regression runs

| Group                                                 | Tests | Passed | Failed | Notes                                                                                                                                                              |
| ----------------------------------------------------- | ----- | ------ | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Jobs and company profile (desktop + mobile)           | 22    | 21     | 1      | The failure (mobile home search) passed twice when re-run alone: rate limit. QA-009 and QA-011 stay as expected failures                                           |
| Auth and access (desktop)                             | 46    | 46     | 0      | Includes setup. The shared login dialog change broke nothing                                                                                                       |
| Public pages and forms (desktop + mobile)             | 44    | 40     | 4      | All 4 passed when re-run once the backend quota had recovered. During the run, the backend answered "Too Many Attempts" and `/jobs` and `/faq` rendered 500 (P-15) |
| Candidate and company sweep + apply journey (desktop) | 35    | 31     | 4      | The 4 failures are the open bugs QA-012 (3 pages) and QA-013, unchanged                                                                                            |
| Performance and SEO (desktop)                         | 23    | 12     | 11     | Was 9 passed and 14 failed. The 11 remaining failures are QA-020 (not approved for fixing)                                                                         |

Checks run on the changed files: `npx eslint` on every changed file and `npx tsc --noEmit` on the project, both clean. `npm run build` succeeded.

## 4. Open after regression

- Not approved for fixing yet: QA-003, QA-004, QA-005, QA-007, QA-010, QA-011, QA-012, QA-013, QA-015, QA-020, QA-021, and the rest of QA-018.
- Backend: QA-001, QA-002, QA-009, QA-014.
- Content: QA-019.
- Possible issues P-01 to P-17 still need a decision.

## 5. Test data

After the runs, no `qa-test-` jobs or extra members are left on the test server. The 4 role accounts (`qa-test-admin`, `qa-test-recruiter`, `qa-test-branding_specialist`, `qa-test-hiring_manager`) remain on purpose. One contact message from `qa-test-contact` remains (no delete API).
