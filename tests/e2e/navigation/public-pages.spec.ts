import type { Page } from '@playwright/test';
import { expect, test } from '../../fixtures';
import { LOCALES, PUBLIC_ROUTES } from '../../data/test-data';

test.use({ storageState: { cookies: [], origins: [] } });

async function brokenImages(page: Page) {
  return page.evaluate(() =>
    Array.from(document.images)
      .filter((img) => img.complete && img.naturalWidth === 0 && img.src)
      .map((img) => img.currentSrc || img.src),
  );
}

// NAV-01 and NAV-05: every public page loads cleanly in both languages.
for (const locale of LOCALES) {
  for (const route of PUBLIC_ROUTES) {
    const url = `/${locale}${route === '/' ? '' : route}`;

    test(`NAV-01 ${url} loads without errors`, async ({ page, pageIssues }) => {
      const response = await page.goto(url, { waitUntil: 'networkidle' });

      expect(response?.status(), 'HTTP status').toBe(200);
      await expect(page.locator('html')).toHaveAttribute('lang', locale);
      await expect(page.locator('html')).toHaveAttribute(
        'dir',
        locale === 'ar' ? 'rtl' : 'ltr',
      );
      // Heading structure is checked in the accessibility suite (step 9).
      await expect(page.locator('main').first()).toBeVisible();

      // Lazy images only load once scrolled into view.
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForLoadState('networkidle');

      expect.soft(await brokenImages(page), 'broken images').toEqual([]);
      expect.soft(pageIssues.pageErrors, 'uncaught page errors').toEqual([]);
      expect.soft(pageIssues.failedRequests, 'failed requests').toEqual([]);
      expect.soft(pageIssues.consoleErrors, 'console errors').toEqual([]);
    });
  }
}

// NAV-02: every internal link on the public pages resolves.
test('NAV-02 internal links on public pages are not broken', async ({
  page,
}) => {
  test.setTimeout(180_000);
  const links = new Set<string>();

  for (const route of PUBLIC_ROUTES) {
    await page.goto(`/en${route === '/' ? '' : route}`);
    const hrefs = await page.$$eval('a[href]', (anchors) =>
      anchors.map((a) => (a as HTMLAnchorElement).href),
    );
    for (const href of hrefs) {
      const url = new URL(href);
      if (url.origin !== new URL(page.url()).origin) continue;
      links.add(url.pathname + url.search);
    }
  }

  const broken: string[] = [];
  for (const link of links) {
    const response = await page.request.get(link, { maxRedirects: 5 });
    if (response.status() >= 400)
      broken.push(`${link} -> ${response.status()}`);
  }

  test.info().annotations.push({
    type: 'links checked',
    description: String(links.size),
  });
  expect(broken).toEqual([]);
});

// NAV-04: unknown routes show the not-found page.
test('NAV-04 an unknown route returns 404', async ({ page }) => {
  const response = await page.goto('/en/qa-test-route-that-does-not-exist');
  expect(response?.status()).toBe(404);
});
