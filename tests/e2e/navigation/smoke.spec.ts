import { expect, test } from '../../fixtures';
import { LOCALES } from '../../data/test-data';

// Checks the test setup end to end: server, baseURL, locales and the issue monitor.
for (const locale of LOCALES) {
  test(`home page loads in ${locale}`, async ({ page, pageIssues }) => {
    const response = await page.goto(`/${locale}`);

    expect(response?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', locale);
    await expect(page.locator('html')).toHaveAttribute(
      'dir',
      locale === 'ar' ? 'rtl' : 'ltr',
    );
    await expect(page.locator('main, [role="main"]').first()).toBeVisible();
    expect(pageIssues.pageErrors, 'uncaught page errors').toEqual([]);
  });
}
