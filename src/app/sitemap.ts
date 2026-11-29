import type { MetadataRoute } from 'next';
import { routing } from '@/i18n/routing';
import { getSiteBaseUrl } from '@/shared/lib/site-url';

const PUBLIC_PATHS = [
  '',
  '/jobs',
  '/about',
  '/contact',
  '/faq',
  '/for-employers',
  '/privacy-policy',
  '/terms-conditions',
];

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteBaseUrl();

  return PUBLIC_PATHS.flatMap((path) =>
    routing.locales.map((locale) => ({
      url: `${siteUrl}/${locale}${path}`,
      alternates: {
        languages: Object.fromEntries(
          routing.locales.map((alt) => [alt, `${siteUrl}/${alt}${path}`]),
        ),
      },
    })),
  );
}
