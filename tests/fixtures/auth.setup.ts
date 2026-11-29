import { expect, test as setup } from '@playwright/test';
import { signInToApp } from '../utils/app-auth';
import {
  QA_ROLES,
  authStatePath,
  blockedReason,
  getAuthRole,
  getCredentials,
  getExpectedCompanyRole,
} from '../utils/env';

// Signs in once per role and saves the browser state, so tests start logged in.
for (const role of QA_ROLES) {
  setup(`authenticate as ${role}`, async ({ page }) => {
    const credentials = getCredentials(role);
    setup.skip(!credentials, blockedReason(role));
    if (!credentials) return;

    const session = await signInToApp(page.request, role, credentials);

    expect(session.authRole, 'session role').toBe(getAuthRole(role));
    const expectedCompanyRole = getExpectedCompanyRole(role);
    if (expectedCompanyRole) {
      expect(
        session.companyRole,
        `the account set for ${role} must have that company role`,
      ).toBe(expectedCompanyRole);
    }

    await page.context().storageState({ path: authStatePath(role) });
  });
}
