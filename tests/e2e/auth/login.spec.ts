import { expect, test } from '../../fixtures';
import { getAppSession } from '../../utils/app-auth';
import { blockedReason, getCredentials } from '../../utils/env';

// Fresh context (no saved session) so the login form is exercised end to end.
test.use({ storageState: { cookies: [], origins: [] } });

const candidate = getCredentials('candidate');

test.describe('Candidate login form', () => {
  test.skip(!candidate, blockedReason('candidate'));

  test('AUTH-01 valid credentials sign the user in and leave the login page', async ({
    page,
  }) => {
    await page.goto('/en/auth/candidate/login');
    await page.locator('#email').fill(candidate!.email);
    await page.locator('#password').fill(candidate!.password);
    await page.getByRole('button', { name: /login/i }).click();

    await expect(page).not.toHaveURL(/\/auth\/candidate\/login/, {
      timeout: 20_000,
    });
    const session = await getAppSession(page.request);
    expect(session.authRole).toBe('candidate');
  });

  test('AUTH-03 wrong password shows an error and creates no session', async ({
    page,
  }) => {
    await page.goto('/en/auth/candidate/login');
    await page.locator('#email').fill(candidate!.email);
    await page.locator('#password').fill('Wrong@123456');
    await page.getByRole('button', { name: /login/i }).click();

    await expect(page.locator('[data-sonner-toast]')).toContainText(
      /invalid|incorrect|wrong|خطأ|غير/i,
    );
    await expect(page).toHaveURL(/\/auth\/candidate\/login/);
    const session = await getAppSession(page.request);
    expect(session.authRole, 'no session after a failed login').toBeFalsy();
  });

  test('AUTH-03 empty fields are blocked by validation', async ({ page }) => {
    await page.goto('/en/auth/candidate/login');
    await page.getByRole('button', { name: /login/i }).click();

    await expect(page).toHaveURL(/\/auth\/candidate\/login/);
    const session = await getAppSession(page.request);
    expect(session.authRole).toBeFalsy();
  });
});
