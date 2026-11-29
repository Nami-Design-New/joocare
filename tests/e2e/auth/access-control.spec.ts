import { asRole, expect, test } from '../../fixtures';
import type { QaRole } from '../../utils/env';

// Mirrors src/features/company/constants/company-role-access.ts.
// `home` is where the proxy sends a role that opens a page it may not see.
type RoleMatrix = {
  home: string;
  allowed: string[];
  forbidden: string[];
};

const COMPANY_MATRIX: Record<Exclude<QaRole, 'candidate'>, RoleMatrix> = {
  recruitment_manager: {
    home: '/company/dashboard',
    allowed: [
      '/company/dashboard',
      '/company/users',
      '/company/job-management',
    ],
    forbidden: [],
  },
  admin: {
    home: '/company/dashboard',
    allowed: [
      '/company/dashboard',
      '/company/users',
      '/company/recruiter-activity',
    ],
    forbidden: ['/company/job-management', '/company/post-job'],
  },
  recruiter: {
    home: '/company/dashboard',
    allowed: [
      '/company/dashboard',
      '/company/job-management',
      '/company/projects',
    ],
    forbidden: ['/company/users', '/company/roles-and-permissions'],
  },
  branding_specialist: {
    home: '/company/company-profile',
    allowed: [
      '/company/company-profile',
      '/company/account-settings/basic-info',
    ],
    forbidden: ['/company/dashboard', '/company/users'],
  },
  hiring_manager: {
    home: '/company/projects',
    allowed: ['/company/projects', '/company/account-settings/basic-info'],
    forbidden: ['/company/dashboard', '/company/users'],
  },
};

function pathOf(url: string) {
  return new URL(url).pathname.replace(/^\/(en|ar)(?=\/|$)/, '') || '/';
}

// AUTH-05: a logged-out visitor is sent to the right login with callbackUrl.
test.describe('Unauthenticated access', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('AUTH-05 company page redirects to employer login with callbackUrl', async ({
    page,
  }) => {
    await page.goto('/en/company/dashboard');
    await expect(page).toHaveURL(/\/auth\/employer\/login\?callbackUrl=/);
  });

  test('AUTH-05 candidate page redirects to candidate login with callbackUrl', async ({
    page,
  }) => {
    await page.goto('/en/candidate/profile');
    await expect(page).toHaveURL(/\/auth\/candidate\/login\?callbackUrl=/);
  });
});

// AUTH-09: each company role reaches its own pages and is redirected from the others.
for (const [role, matrix] of Object.entries(COMPANY_MATRIX) as [
  Exclude<QaRole, 'candidate'>,
  RoleMatrix,
][]) {
  test.describe(`Company access control: ${role}`, () => {
    asRole(role);

    for (const route of matrix.allowed) {
      test(`AUTH-09 ${role} may open ${route}`, async ({ page }) => {
        await page.goto(`/en${route}`);
        // Allowed means not bounced to login and not bounced to the role's home.
        await expect(page).not.toHaveURL(/\/auth\//);
        expect(pathOf(page.url())).toBe(route);
      });
    }

    for (const route of matrix.forbidden) {
      test(`AUTH-09 ${role} is redirected from ${route} to its home`, async ({
        page,
      }) => {
        await page.goto(`/en${route}`);
        await expect(page).not.toHaveURL(new RegExp(`${route}$`));
        expect(pathOf(page.url()), 'redirected to the role home').toBe(
          matrix.home,
        );
      });
    }
  });
}

// AUTH-08: a candidate cannot open company pages.
test.describe('Candidate cannot open company pages', () => {
  asRole('candidate');

  test('AUTH-08 candidate on a company page is redirected away', async ({
    page,
  }) => {
    await page.goto('/en/company/dashboard');
    await expect(page).not.toHaveURL(/\/company\/dashboard/);
    expect(pathOf(page.url())).not.toContain('/company');
  });
});
