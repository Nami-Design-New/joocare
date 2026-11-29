import fs from 'node:fs';
import type { Page } from '@playwright/test';
import { expect, test } from '../fixtures';

test.use({ storageState: { cookies: [], origins: [] } });

type Metrics = {
  url: string;
  ttfbMs: number;
  domContentLoadedMs: number;
  loadMs: number;
  lcpMs: number | null;
  cls: number;
  requests: number;
  transferKB: number;
  largest: string[];
  duplicateApiCalls: string[];
};

// Measured in this lab setup (local production build, no throttling). Not field data.
async function measure(page: Page, url: string): Promise<Metrics> {
  await page.addInitScript(() => {
    const w = window as unknown as { __lcp: number | null; __cls: number };
    w.__lcp = null;
    w.__cls = 0;
    new PerformanceObserver((list) => {
      const entries = list.getEntries();
      w.__lcp = entries[entries.length - 1].startTime;
    }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((list) => {
      for (const e of list.getEntries() as (PerformanceEntry & {
        value: number;
        hadRecentInput: boolean;
      })[]) {
        if (!e.hadRecentInput) w.__cls += e.value;
      }
    }).observe({ type: 'layout-shift', buffered: true });
  });

  const apiCalls: string[] = [];
  page.on('request', (r) => {
    if (/admin\.joocare|\/api\//.test(r.url()) && r.method() === 'GET') {
      apiCalls.push(r.url().split('#')[0]);
    }
  });

  await page.goto(url, { waitUntil: 'networkidle' });
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight / 2));
  await page.waitForTimeout(1500);

  const data = await page.evaluate(() => {
    const nav = performance.getEntriesByType(
      'navigation',
    )[0] as PerformanceNavigationTiming;
    const res = performance.getEntriesByType(
      'resource',
    ) as PerformanceResourceTiming[];
    const w = window as unknown as { __lcp: number | null; __cls: number };
    return {
      ttfbMs: Math.round(nav.responseStart),
      domContentLoadedMs: Math.round(nav.domContentLoadedEventEnd),
      loadMs: Math.round(nav.loadEventEnd),
      lcpMs: w.__lcp === null ? null : Math.round(w.__lcp),
      cls: Math.round(w.__cls * 1000) / 1000,
      requests: res.length + 1,
      transferKB: Math.round(
        (res.reduce((s, r) => s + (r.transferSize || 0), 0) +
          (nav.transferSize || 0)) /
          1024,
      ),
      largest: res
        .filter((r) => r.encodedBodySize > 150 * 1024)
        .sort((a, b) => b.encodedBodySize - a.encodedBodySize)
        .slice(0, 5)
        .map(
          (r) =>
            `${Math.round(r.encodedBodySize / 1024)}KB ${r.name.split('?')[0]}`,
        ),
    };
  });

  const counts = new Map<string, number>();
  for (const call of apiCalls) counts.set(call, (counts.get(call) ?? 0) + 1);
  const duplicateApiCalls = [...counts]
    .filter(([, n]) => n > 1)
    .map(([u, n]) => `${n}x ${u.split('?')[0]}`);

  return { url, ...data, duplicateApiCalls };
}

const PAGES = [
  '/en',
  '/ar',
  '/en/jobs',
  '/en/for-employers',
  '/en/about',
  '/en/contact',
];

test.describe('PERF-01..04 lab measurements', () => {
  for (const url of PAGES) {
    test(url, async ({ page }) => {
      const metrics = await measure(page, url);
      fs.mkdirSync('test-results/perf', { recursive: true });
      fs.writeFileSync(
        `test-results/perf/${url.replace(/\//g, '_')}.json`,
        JSON.stringify(metrics, null, 2),
      );
      await test.info().attach('metrics.json', {
        body: JSON.stringify(metrics, null, 2),
        contentType: 'application/json',
      });

      // Google "good" thresholds, used as soft checks only.
      expect.soft(metrics.lcpMs ?? 0, 'LCP under 2.5s').toBeLessThan(2500);
      expect.soft(metrics.cls, 'CLS under 0.1').toBeLessThan(0.1);
      expect
        .soft(metrics.duplicateApiCalls, 'repeated API calls on load')
        .toEqual([]);
    });
  }

  test('job details', async ({ page }) => {
    await page.goto('/en/jobs');
    const href = await page
      .getByRole('link', { name: 'View Job' })
      .first()
      .getAttribute('href');
    const fresh = await page.context().newPage();
    const metrics = await measure(fresh, href!);
    fs.writeFileSync(
      'test-results/perf/_job-details.json',
      JSON.stringify(metrics, null, 2),
    );
    expect.soft(metrics.lcpMs ?? 0, 'LCP under 2.5s').toBeLessThan(2500);
    expect.soft(metrics.cls, 'CLS under 0.1').toBeLessThan(0.1);
  });
});

type Seo = {
  url: string;
  title: string;
  description: string | null;
  canonical: string | null;
  ogTitle: string | null;
  ogImage: string | null;
  hreflang: string[];
  robots: string | null;
  h1: number;
};

async function readSeo(page: Page, url: string): Promise<Seo> {
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  return page.evaluate((u) => {
    const meta = (sel: string) =>
      document.querySelector(sel)?.getAttribute('content') ?? null;
    return {
      url: u,
      title: document.title,
      description: meta('meta[name="description"]'),
      canonical:
        document.querySelector('link[rel="canonical"]')?.getAttribute('href') ??
        null,
      ogTitle: meta('meta[property="og:title"]'),
      ogImage: meta('meta[property="og:image"]'),
      hreflang: Array.from(
        document.querySelectorAll('link[rel="alternate"][hreflang]'),
      ).map((l) => l.getAttribute('hreflang')!),
      robots: meta('meta[name="robots"]'),
      h1: document.querySelectorAll('h1').length,
    };
  }, url);
}

const SEO_PAGES = [
  '/en',
  '/ar',
  '/en/jobs',
  '/en/about',
  '/en/contact',
  '/en/faq',
  '/en/for-employers',
  '/en/privacy-policy',
  '/en/terms-conditions',
  '/ar/about',
];

test.describe('SEO-01 metadata on public pages', () => {
  const seen = new Map<string, string>();
  for (const url of SEO_PAGES) {
    test(url, async ({ page }) => {
      const seo = await readSeo(page, url);
      fs.mkdirSync('test-results/seo', { recursive: true });
      fs.writeFileSync(
        `test-results/seo/${url.replace(/\//g, '_')}.json`,
        JSON.stringify(seo, null, 2),
      );

      expect.soft(seo.title.length, 'title present').toBeGreaterThan(0);
      expect.soft(seo.description, 'meta description').toBeTruthy();
      expect.soft(seo.canonical, 'canonical link').toBeTruthy();
      expect.soft(seo.ogTitle, 'og:title').toBeTruthy();
      expect
        .soft(seo.hreflang, 'hreflang alternates for en and ar')
        .toEqual(expect.arrayContaining(['en', 'ar']));
      seen.set(url, seo.title);
    });
  }
});

test.describe('SEO-02 crawl files', () => {
  test('robots.txt is served and lists a sitemap', async ({ request }) => {
    const response = await request.get('/robots.txt');
    expect(response.status()).toBe(200);
    expect(await response.text()).toMatch(/sitemap/i);
  });

  test('sitemap.xml is served', async ({ request }) => {
    const response = await request.get('/sitemap.xml');
    expect(response.status()).toBe(200);
    expect(await response.text()).toContain('<urlset');
  });
});

test.describe('SEO-03 private pages are not indexable', () => {
  for (const url of [
    '/en/auth/candidate/login',
    '/en/auth/employer/register',
    '/en/auth/new-password',
  ]) {
    test(url, async ({ page }) => {
      const seo = await readSeo(page, url);
      expect(seo.robots ?? '', 'robots noindex').toMatch(/noindex/);
    });
  }

  test('robots.txt disallows the private areas', async ({ request }) => {
    const text = await (await request.get('/robots.txt')).text();
    expect(text).toMatch(/Disallow:\s*\/(en\/|ar\/|\*\/)?(candidate|company)/i);
  });
});
