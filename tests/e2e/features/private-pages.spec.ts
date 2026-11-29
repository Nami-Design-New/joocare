import type { Page } from '@playwright/test';
import { asRole, expect, test } from '../../fixtures';
import type { PageIssues } from '../../utils/page-monitor';

// Mobile layouts are covered by tests/ui/responsive.spec.ts; run this sweep once, on desktop.
test.skip(({ isMobile }) => isMobile, 'Desktop only');

const CANDIDATE_ROUTES = [
  '/candidate/profile',
  '/candidate/profile/additional-info',
  '/candidate/applications',
  '/candidate/build-cv',
  '/candidate/build-cv/create',
  '/candidate/chat',
  '/candidate/credentials/certificates',
  '/candidate/credentials/licenses',
  '/candidate/credentials/qualifications',
  '/candidate/cv-match-ats',
  '/candidate/ai-job-match',
  '/candidate/profile-insights',
  '/candidate/settings/basic-info',
  '/candidate/settings/change-password',
];

const COMPANY_ROUTES = [
  '/company/dashboard',
  '/company/dashboard/active-jobs',
  '/company/job-management',
  '/company/post-job',
  '/company/talent-database',
  '/company/projects',
  '/company/assessments',
  '/company/assessments-results',
  '/company/chat',
  '/company/company-profile',
  '/company/complete-account',
  '/company/users',
  '/company/roles-and-permissions',
  '/company/recruiter-activity',
  '/company/account-settings/basic-info',
  '/company/account-settings/business-verification',
  '/company/account-settings/change-password',
];

async function checkPage(page: Page, issues: PageIssues, route: string) {
  const response = await page.goto(`/en${route}`, {
    waitUntil: 'networkidle',
  });

  expect(response?.status(), 'HTTP status').toBe(200);
  await expect(page, 'not sent to login').not.toHaveURL(/\/auth\//);
  expect(new URL(page.url()).pathname, 'stays on the page').toBe(`/en${route}`);
  await expect(page.locator('main').first()).toBeVisible();
  await expect(
    page.getByText(/Something went wrong/i),
    'no error page',
  ).toHaveCount(0);
  expect.soft(issues.pageErrors, 'uncaught page errors').toEqual([]);
  expect.soft(issues.failedRequests, 'failed requests').toEqual([]);
  expect.soft(issues.consoleErrors, 'console errors').toEqual([]);
}

test.describe('Candidate pages load cleanly', () => {
  asRole('candidate');
  for (const route of CANDIDATE_ROUTES) {
    test(`CAND sweep ${route}`, async ({ page, pageIssues }) => {
      await checkPage(page, pageIssues, route);
    });
  }
});

test.describe('Company pages load cleanly', () => {
  asRole('recruitment_manager');
  for (const route of COMPANY_ROUTES) {
    test(`COMP sweep ${route}`, async ({ page, pageIssues }) => {
      await checkPage(page, pageIssues, route);
    });
  }
});
