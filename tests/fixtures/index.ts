import fs from 'node:fs';
import { test as base, expect } from '@playwright/test';
import { hasIssues, monitorPage, type PageIssues } from '../utils/page-monitor';
import {
  authStatePath,
  blockedReason,
  hasCredentials,
  type QaRole,
} from '../utils/env';

type Fixtures = {
  /** Console errors, page errors and failed requests seen during the test. Attached to the report. */
  pageIssues: PageIssues;
};

export const test = base.extend<Fixtures>({
  pageIssues: async ({ page }, provide, testInfo) => {
    const issues = monitorPage(page);
    await provide(issues);
    if (hasIssues(issues)) {
      await testInfo.attach('page-issues.json', {
        body: JSON.stringify(issues, null, 2),
        contentType: 'application/json',
      });
    }
  },
});

/**
 * Runs the tests in the current `describe` as `role`, using the state saved by auth.setup.ts.
 * Tests are skipped as blocked when that role has no credentials in .env.test.
 */
export function asRole(role: QaRole) {
  const statePath = authStatePath(role);
  const ready = hasCredentials(role) && fs.existsSync(statePath);
  test.use({ storageState: ready ? statePath : { cookies: [], origins: [] } });
  test.beforeEach(() => {
    test.skip(!ready, blockedReason(role));
  });
}

export { expect };
