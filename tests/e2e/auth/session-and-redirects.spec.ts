import { asRole, expect, test } from '../../fixtures';
import { getAppSession } from '../../utils/app-auth';
import { blockedReason, getCredentials } from '../../utils/env';

function pathOf(url: string) {
  return new URL(url).pathname;
}

test.describe('AUTH-06 callbackUrl handling', () => {
  asRole('candidate');

  test('a same-site callbackUrl is honoured after the auth-page redirect', async ({
    page,
  }) => {
    await page.goto(
      '/en/auth/candidate/login?callbackUrl=/en/candidate/profile',
    );
    await expect(page).toHaveURL(/\/en\/candidate\/profile$/);
  });

  for (const unsafe of [
    'https://evil.example.com',
    '//evil.example.com',
    'https://evil.example.com/en/candidate/profile',
  ]) {
    test(`an external callbackUrl is ignored: ${unsafe}`, async ({ page }) => {
      await page.goto(
        `/en/auth/candidate/login?callbackUrl=${encodeURIComponent(unsafe)}`,
      );
      await expect(page).toHaveURL(/localhost:3000\/en\/?$/);
      expect(new URL(page.url()).hostname).not.toContain('evil');
    });
  }
});

test.describe('AUTH-07 / AUTH-08 logged-in users and the wrong area', () => {
  asRole('candidate');

  test('a logged-in candidate is bounced off both login pages', async ({
    page,
  }) => {
    for (const login of [
      '/en/auth/candidate/login',
      '/en/auth/employer/login',
    ]) {
      await page.goto(login);
      await expect(page).not.toHaveURL(/\/auth\//);
    }
  });

  test('a candidate on /for-employers is sent to the home page', async ({
    page,
  }) => {
    await page.goto('/en/for-employers');
    expect(pathOf(page.url())).toBe('/en');
  });
});

test.describe('AUTH-08 an employer cannot open candidate pages', () => {
  asRole('recruitment_manager');

  test('employer on a candidate page is redirected to its own home', async ({
    page,
  }) => {
    await page.goto('/en/candidate/profile');
    await expect(page).not.toHaveURL(/\/candidate\//);
  });

  test('employer on the home page is sent to /for-employers', async ({
    page,
  }) => {
    await page.goto('/en');
    await expect(page).toHaveURL(/\/en\/for-employers$/);
  });
});

test.describe('AUTH-14 session persistence', () => {
  asRole('candidate');

  test('the session survives a reload and a new tab', async ({
    page,
    context,
  }) => {
    await page.goto('/en/candidate/profile');
    await page.reload();
    await expect(page).toHaveURL(/\/candidate\/profile$/);

    const second = await context.newPage();
    await second.goto('/en/candidate/profile');
    await expect(second).toHaveURL(/\/candidate\/profile$/);
    expect((await getAppSession(second.request)).authRole).toBe('candidate');
  });
});

test.describe('AUTH-04 sign out', () => {
  asRole('candidate');

  test('signing out clears the session and protected pages redirect to login', async ({
    page,
  }) => {
    // No page is open yet, so no in-flight session refresh can re-set the cookie after sign-out.
    expect((await getAppSession(page.request)).authRole).toBe('candidate');
    const csrf = (await (await page.request.get('/api/auth/csrf')).json()) as {
      csrfToken: string;
    };
    await page.request.post('/api/auth/signout', {
      form: { csrfToken: csrf.csrfToken, json: 'true' },
    });

    expect((await getAppSession(page.request)).authRole).toBeFalsy();
    await page.goto('/en/candidate/profile');
    await expect(page).toHaveURL(/\/auth\/candidate\/login\?callbackUrl=/);
  });
});

test.describe('AUTH-02 employer login form', () => {
  test.use({ storageState: { cookies: [], origins: [] } });
  const manager = getCredentials('recruitment_manager');
  test.skip(!manager, blockedReason('recruitment_manager'));

  test('a company user signs in and lands on a company page', async ({
    page,
  }) => {
    await page.goto('/en/auth/employer/login');
    await page.locator('#email').fill(manager!.email);
    await page.locator('#password').fill(manager!.password);
    await page.getByRole('button', { name: /login/i }).click();

    await expect(page).not.toHaveURL(/\/auth\//, { timeout: 20_000 });
    expect((await getAppSession(page.request)).authRole).toBe('employer');
  });
});

test.describe('AUTH-22 / PUB-08 pages outside the protected prefixes', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('hiring-manager review page without a token shows the invalid-link state', async ({
    page,
    pageIssues,
  }) => {
    await page.goto('/en/hiring-manager/1');
    await expect(page.getByText(/invalid or has expired/i)).toBeVisible();
    expect(pageIssues.pageErrors).toEqual([]);
  });

  test('the internal demo page is not publicly reachable', async ({ page }) => {
    test.fail(true, 'Known issue: /shared-copmonents-page is open to anyone');
    const response = await page.goto('/en/shared-copmonents-page');
    expect(response?.status()).toBe(404);
  });
});
