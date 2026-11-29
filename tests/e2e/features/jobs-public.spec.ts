import type { Page } from '@playwright/test';
import { expect, test } from '../../fixtures';
import { blockedReason, getCredentials } from '../../utils/env';

// Desktop (lg and up) shows the filters in a sidebar; smaller screens open a dialog.
async function openFilters(page: Page) {
  const sidebar = page.locator('aside').filter({
    has: page.getByRole('button', { name: 'Apply Filters' }),
  });
  if (await sidebar.isVisible()) return sidebar;
  await page.getByRole('button', { name: 'Filters' }).click();
  return page.getByRole('dialog');
}

test.use({ storageState: { cookies: [], origins: [] } });

const jobTitles = 'main h6 a';
const pagination = 'nav[aria-label="Pagination"]';

test.describe('PUB-02 jobs list', () => {
  test('search by keyword updates the URL, title and results', async ({
    page,
  }) => {
    await page.goto('/en/jobs');
    await page
      .getByRole('textbox', { name: 'Job title or keyword' })
      .fill('Pharmacist');
    await page.getByRole('button', { name: 'Search', exact: true }).click();

    await expect(page).toHaveURL(/search=Pharmacist/);
    await expect(page).toHaveTitle(/Pharmacist/);
    const titles = await page.locator(jobTitles).allTextContents();
    expect(titles.length).toBeGreaterThan(0);
    for (const title of titles) expect(title).toMatch(/pharmacist/i);
  });

  test('a search with no match shows the empty state and no pagination', async ({
    page,
  }) => {
    await page.goto('/en/jobs?search=qa-test-zzzz-no-such-job');
    await expect(page.getByText(/No jobs matched/i)).toBeVisible();
    await expect(page.locator(jobTitles)).toHaveCount(0);
    await expect(page.locator(pagination)).toHaveCount(0);
    await expect(
      page.getByRole('textbox', { name: 'Job title or keyword' }),
    ).toHaveValue('qa-test-zzzz-no-such-job');
  });

  test('pagination moves to page 2 with different results', async ({
    page,
  }) => {
    await page.goto('/en/jobs');
    const firstOnPage1 = await page.locator(jobTitles).first().textContent();
    await page
      .locator(pagination)
      .getByRole('link', { name: 'Next page' })
      .click();

    await expect(page).toHaveURL(/page=2/);
    await expect(page.locator(`${pagination} [aria-current]`)).toHaveText('2');
    await expect(page.locator(jobTitles).first()).not.toHaveText(firstOnPage1!);
  });

  test('the employment type filter only returns matching jobs', async ({
    page,
  }) => {
    await page.goto('/en/jobs');
    const filters = await openFilters(page);
    await filters.getByRole('button', { name: 'Employment type' }).click();
    await filters.getByText('Part-Time', { exact: true }).click();
    await filters.getByRole('button', { name: 'Apply Filters' }).click();

    await expect(page).toHaveURL(/employment_types/);
    const jobs = await page.locator(jobTitles).count();
    expect(jobs).toBeGreaterThan(0);
    await expect(
      page.locator('main li').filter({ hasText: /^Part-Time$/ }),
    ).toHaveCount(jobs);
  });

  test('applying filters keeps filters set in closed sections (QA-006)', async ({
    page,
  }) => {
    await page.goto('/en/jobs?employment_types%5B%5D=2');
    const filters = await openFilters(page);
    await filters.getByRole('spinbutton').first().fill('100');
    await filters.getByRole('button', { name: 'Apply Filters' }).click();

    await expect(page).toHaveURL(/min_salary=100/);
    expect(page.url()).toContain('employment_types');
  });
});

test.describe('PUB-01 home search', () => {
  test('searching from the home page opens the jobs list with the query', async ({
    page,
  }) => {
    await page.goto('/en');
    await page
      .locator('main input[placeholder="Job title or keyword"]')
      .fill('Nurse');
    await page.getByRole('button', { name: 'Find Job' }).click();

    await expect(page).toHaveURL(/\/en\/jobs\?search=Nurse/);
    await expect(page.locator(jobTitles).first()).toBeVisible();
  });
});

test.describe('PUB-03 job details', () => {
  test('a job opens from the list with its title in the page title', async ({
    page,
  }) => {
    await page.goto('/en/jobs');
    const title = (await page.locator(jobTitles).first().textContent())!.trim();
    await page.getByRole('link', { name: 'View Job' }).first().click();

    await expect(page).toHaveURL(/\/en\/jobs\/\d+/);
    await expect(page).toHaveTitle(
      new RegExp(title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')),
    );
    await expect(
      page.getByRole('button', { name: 'Apply Now' }).first(),
    ).toBeVisible();
  });

  test('Apply Now while logged out asks the visitor to log in', async ({
    page,
  }) => {
    await page.goto('/en/jobs');
    await page.getByRole('link', { name: 'View Job' }).first().click();
    await page.getByRole('button', { name: 'Apply Now' }).first().click();

    const dialog = page.getByRole('dialog');
    await expect(dialog).toContainText(/sign in/i);
    await dialog.getByText('Login', { exact: true }).click();
    await expect(page).toHaveURL(/\/auth\/candidate\/login/);
  });

  test('logging in from Apply Now returns to the job (QA-008)', async ({
    page,
  }) => {
    const candidate = getCredentials('candidate');
    test.skip(!candidate, blockedReason('candidate'));

    await page.goto('/en/jobs');
    await page.getByRole('link', { name: 'View Job' }).first().click();
    await expect(page).toHaveURL(/\/en\/jobs\/\d+/);
    const jobPath = new URL(page.url()).pathname;
    await page.getByRole('button', { name: 'Apply Now' }).first().click();
    await page.getByRole('dialog').getByText('Login', { exact: true }).click();

    await expect(page).toHaveURL(/callbackUrl=.*jobs/);
    await page.locator('#email').fill(candidate!.email);
    await page.locator('#password').fill(candidate!.password);
    await page.getByRole('button', { name: /login/i }).click();
    await expect(page).toHaveURL(new RegExp(`${jobPath}$`), {
      timeout: 20_000,
    });
  });

  test('an unknown job id shows not found, not a server error (QA-011)', async ({
    page,
  }) => {
    test.fail(
      true,
      'QA-011: backend answers HTTP 200 "job not found" and the page renders a 500',
    );
    const response = await page.goto('/en/jobs/999999999');
    expect(response?.status()).toBeLessThan(500);
  });
});

test.describe('PUB-04 company profile', () => {
  test('a company profile opens from a job (QA-009)', async ({ page }) => {
    test.fail(true, 'QA-009: backend returns 500 for every company profile');
    await page.goto('/en/jobs');
    await page.getByRole('link', { name: 'View Job' }).first().click();
    await page.getByRole('link', { name: 'View Profile' }).first().click();

    await expect(page).toHaveURL(/shared-company-profile/);
    await expect(page.getByText(/Something went wrong/i)).toHaveCount(0);
  });
});
