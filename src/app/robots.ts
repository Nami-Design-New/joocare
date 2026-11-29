import type { MetadataRoute } from 'next';
import { getSiteBaseUrl } from '@/shared/lib/site-url';

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteBaseUrl();

  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api/', '/*/auth/', '/*/candidate/', '/*/company/'],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
