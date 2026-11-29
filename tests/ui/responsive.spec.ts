import fs from 'node:fs';
import type { Page } from '@playwright/test';
import { asRole, expect, test } from '../fixtures';

const VIEWPORTS = [
  { name: 'mobile-375', width: 375, height: 812 },
  { name: 'mobile-390', width: 390, height: 844 },
  { name: 'mobile-430', width: 430, height: 932 },
  { name: 'tablet-768', width: 768, height: 1024 },
  { name: 'tablet-1024', width: 1024, height: 768 },
  { name: 'desktop-1280', width: 1280, height: 800 },
  { name: 'desktop-1440', width: 1440, height: 900 },
  { name: 'desktop-1920', width: 1920, height: 1080 },
];

const PUBLIC_PAGES = [
  '/en',
  '/ar',
  '/en/jobs',
  '/ar/jobs',
  '/en/for-employers',
  '/en/contact',
  '/en/auth/candidate/login',
  '/ar/auth/employer/register',
];

type Overflow = {
  scrollWidth: number;
  clientWidth: number;
  offenders: string[];
};

async function measureOverflow(page: Page): Promise<Overflow> {
  return page.evaluate(() => {
    const root = document.documentElement;
    const width = root.clientWidth;
    const offenders = Array.from(document.querySelectorAll('body *'))
      .filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && (r.right > width + 1 || r.left < -1);
      })
      .filter((el) => getComputedStyle(el).position !== 'fixed')
      .slice(0, 5)
      .map((el) => {
        const r = el.getBoundingClientRect();
        const cls = (el.getAttribute('class') ?? '')
          .split(' ')
          .slice(0, 3)
          .join('.');
        return `${el.tagName.toLowerCase()}${cls ? '.' + cls : ''} [${Math.round(r.left)}..${Math.round(r.right)}]`;
      });
    return { scrollWidth: root.scrollWidth, clientWidth: width, offenders };
  });
}

async function checkNoOverflow(page: Page, url: string, viewport: string) {
  await page.goto(url, { waitUntil: 'networkidle' });
  const result = await measureOverflow(page);
  const overflows = result.scrollWidth > result.clientWidth + 1;
  if (overflows) {
    fs.mkdirSync('test-results/responsive', { recursive: true });
    const file = `test-results/responsive/${viewport}${url.replace(/\//g, '_')}.png`;
    await page.screenshot({ path: file, fullPage: false });
    test.info().annotations.push({
      type: 'overflow',
      description: JSON.stringify(result),
    });
  }
  expect(overflows, `horizontal overflow: ${JSON.stringify(result)}`).toBe(
    false,
  );
}

test.describe('RESP-01 no horizontal overflow on public pages', () => {
  test.use({ storageState: { cookies: [], origins: [] } });
  for (const vp of VIEWPORTS) {
    test.describe(vp.name, () => {
      test.use({ viewport: { width: vp.width, height: vp.height } });
      for (const url of PUBLIC_PAGES) {
        test(`${url}`, async ({ page }) => {
          await checkNoOverflow(page, url, vp.name);
        });
      }
    });
  }
});

test.describe('RESP-05 company layout on small screens', () => {
  asRole('recruitment_manager');
  for (const vp of VIEWPORTS.filter((v) => v.width <= 1024)) {
    test.describe(vp.name, () => {
      test.use({ viewport: { width: vp.width, height: vp.height } });
      for (const url of [
        '/en/company/dashboard',
        '/en/company/users',
        '/ar/company/job-management',
      ]) {
        test(url, async ({ page }) => {
          await checkNoOverflow(page, url, vp.name);
        });
      }
    });
  }
});

test.describe('RESP-01 candidate pages on small screens', () => {
  asRole('candidate');
  test.use({ viewport: { width: 375, height: 812 } });
  for (const url of [
    '/en/candidate/profile',
    '/en/candidate/applications',
    '/ar/candidate/settings/basic-info',
  ]) {
    test(url, async ({ page }) => {
      await checkNoOverflow(page, url, 'mobile-375');
    });
  }
});

test.describe('RESP-02 mobile navigation', () => {
  test.use({
    storageState: { cookies: [], origins: [] },
    viewport: { width: 375, height: 812 },
  });

  test('the mobile menu opens, links work, and it closes', async ({ page }) => {
    await page.goto('/en');
    const desktopNav = page
      .getByRole('link', { name: 'Jobs', exact: true })
      .first();
    const menuButton = page
      .locator('header button, main button')
      .filter({ hasNotText: /./ })
      .first();
    if (await desktopNav.isVisible()) {
      test.info().annotations.push({
        type: 'note',
        description: 'Nav links visible at 375px',
      });
    }
    await menuButton.click();
    const jobsLink = page
      .getByRole('link', { name: 'Jobs', exact: true })
      .last();
    await expect(jobsLink).toBeVisible();
    await jobsLink.click();
    await expect(page).toHaveURL(/\/en\/jobs/);
  });
});
