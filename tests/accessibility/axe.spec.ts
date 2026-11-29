import fs from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { asRole, expect, test } from '../fixtures';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

type Finding = {
  page: string;
  id: string;
  impact: string | null | undefined;
  help: string;
  nodes: number;
  sample: string[];
};

async function scan(page: Page, url: string) {
  await page.goto(url, { waitUntil: 'networkidle' });
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  const findings: Finding[] = results.violations.map((v) => ({
    page: url,
    id: v.id,
    impact: v.impact,
    help: v.help,
    nodes: v.nodes.length,
    sample: v.nodes.slice(0, 3).map((n) => n.target.join(' ')),
  }));

  fs.mkdirSync('test-results/a11y', { recursive: true });
  fs.writeFileSync(
    `test-results/a11y/${url.replace(/\//g, '_') || 'root'}.json`,
    JSON.stringify(findings, null, 2),
  );
  await test.info().attach('axe-violations.json', {
    body: JSON.stringify(findings, null, 2),
    contentType: 'application/json',
  });
  return findings;
}

// Critical findings fail the test. Serious and lower ones are reported, not failed.
function assertNoCritical(findings: Finding[]) {
  const critical = findings.filter((f) => f.impact === 'critical');
  expect
    .soft(
      critical.map((f) => `${f.id} (${f.nodes})`),
      'critical violations',
    )
    .toEqual([]);
}

test.describe('A11Y-01 public pages', () => {
  test.use({ storageState: { cookies: [], origins: [] } });
  for (const url of [
    '/en',
    '/ar',
    '/en/jobs',
    '/en/about',
    '/en/contact',
    '/en/faq',
    '/en/for-employers',
    '/en/auth/candidate/login',
    '/en/auth/candidate/register',
    '/en/auth/employer/register',
    '/ar/auth/candidate/login',
  ]) {
    test(url, async ({ page }) => {
      assertNoCritical(await scan(page, url));
    });
  }

  test('job details', async ({ page }) => {
    await page.goto('/en/jobs');
    const href = await page
      .getByRole('link', { name: 'View Job' })
      .first()
      .getAttribute('href');
    assertNoCritical(await scan(page, href!));
  });
});

test.describe('A11Y-01 candidate pages', () => {
  asRole('candidate');
  for (const url of [
    '/en/candidate/profile',
    '/en/candidate/applications',
    '/en/candidate/settings/change-password',
  ]) {
    test(url, async ({ page }) => {
      assertNoCritical(await scan(page, url));
    });
  }
});

test.describe('A11Y-01 company pages', () => {
  asRole('recruitment_manager');
  for (const url of [
    '/en/company/dashboard',
    '/en/company/users',
    '/en/company/job-management',
    '/en/company/post-job',
  ]) {
    test(url, async ({ page }) => {
      assertNoCritical(await scan(page, url));
    });
  }
});

test.describe('A11Y-02 keyboard', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('login form can be completed with the keyboard and focus is visible', async ({
    page,
  }) => {
    await page.goto('/en/auth/candidate/login');
    const visited: string[] = [];
    let focusVisible = true;
    for (let i = 0; i < 25; i++) {
      await page.keyboard.press('Tab');
      const info = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement | null;
        if (!el) return null;
        const s = getComputedStyle(el);
        const visible =
          (s.outlineStyle !== 'none' && s.outlineWidth !== '0px') ||
          s.boxShadow !== 'none';
        return { id: el.id || el.getAttribute('name') || el.tagName, visible };
      });
      if (!info) continue;
      visited.push(info.id);
      if (['email', 'password'].includes(info.id) && !info.visible)
        focusVisible = false;
    }
    expect(visited, 'email reachable by Tab').toContain('email');
    expect(visited, 'password reachable by Tab').toContain('password');
    expect.soft(focusVisible, 'focus indicator on form fields').toBe(true);
  });

  test('the filter dialog closes with Escape and returns focus', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/en/jobs');
    const trigger = page.getByRole('button', { name: 'Filters' });
    await trigger.click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(trigger).toBeFocused();
  });
});

test.describe('A11Y-04 headings', () => {
  test.use({ storageState: { cookies: [], origins: [] } });
  for (const url of [
    '/en',
    '/en/jobs',
    '/en/about',
    '/en/contact',
    '/en/faq',
    '/en/for-employers',
    '/en/auth/candidate/login',
  ]) {
    test(`${url} has exactly one h1`, async ({ page }) => {
      await page.goto(url, { waitUntil: 'networkidle' });
      expect(await page.locator('h1').count()).toBe(1);
    });
  }
});
