import type { APIRequestContext } from '@playwright/test';
import { asRole, expect, test } from '../../fixtures';
import {
  backendLogin,
  backendUrl,
  createBackendContext,
  readResult,
} from '../../utils/backend-api';
import { getCredentials, hasCredentials } from '../../utils/env';
import {
  createQaJob,
  deleteLeftoverQaJobs,
  deleteQaJob,
  type QaJob,
} from '../../utils/qa-job';

// CAND-05 / COMP-04 / API-08: a company opens a qa-test job, a candidate applies
// through the UI, both sides see the application, then the job is deleted.
test.describe.configure({ mode: 'serial' });
// Creates and deletes test data: run once, on desktop only.
test.skip(({ isMobile }) => isMobile, 'Desktop only');

let company: APIRequestContext;
let job: QaJob;

test.beforeAll(async () => {
  test.skip(
    !hasCredentials('recruitment_manager') || !hasCredentials('candidate'),
    'Blocked: needs the candidate and recruitment_manager accounts',
  );
  const login = await createBackendContext();
  const token = await backendLogin(
    login,
    'employer',
    getCredentials('recruitment_manager')!,
  );
  await login.dispose();
  company = await createBackendContext({ token });
  await deleteLeftoverQaJobs(company);
  job = await createQaJob(company);
});

test.afterAll(async () => {
  if (company && job) await deleteQaJob(company, job);
  await company?.dispose();
});

test('API-08 the new qa-test job is public', async () => {
  const anon = await createBackendContext();
  const result = await readResult(
    await anon.get(backendUrl('user', `jobs/${job.id}`)),
  );
  await anon.dispose();
  expect(result.httpStatus).toBe(200);
  expect(JSON.stringify(result.body?.data)).toContain(job.label);
});

test.describe('candidate applies', () => {
  asRole('candidate');

  test('CAND-05 apply through the UI with a CV', async ({ page }) => {
    await page.goto(`/en/jobs/${job.id}`);
    await page.getByRole('button', { name: 'Apply Now' }).first().click();

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();

    const profileCv = dialog.getByRole('radio').first();
    if (await profileCv.isVisible().catch(() => false)) {
      await profileCv.check();
    } else {
      await dialog
        .locator('input[type=file]')
        .setInputFiles('tests/data/qa-test-cv.pdf');
    }
    await dialog.getByRole('button', { name: /apply now/i }).click();

    const success = page.getByRole('dialog');
    await expect(success).toContainText('Application submitted successfully', {
      timeout: 15_000,
    });
    await expect(page.getByText('Already Applied').first()).toBeVisible();

    await success.getByRole('link', { name: 'Go to Job Applications' }).click();
    await expect(page).toHaveURL(/\/candidate\/applications/);
  });

  test('CAND-07 the application appears in My Applications', async ({
    page,
  }) => {
    await page.goto('/en/candidate/applications');
    await expect(page.getByText(job.label).first()).toBeVisible();
  });
});

test('COMP-04 the company sees the application', async () => {
  const result = await readResult(
    await company.get(backendUrl('company', `applications/${job.id}?page=1`)),
  );
  expect(result.httpStatus).toBe(200);
  const rows = (result.body?.data as { data?: unknown[] } | unknown[]) ?? [];
  const list = Array.isArray(rows) ? rows : (rows.data ?? []);
  expect(list.length).toBeGreaterThan(0);
});
