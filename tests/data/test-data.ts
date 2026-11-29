/** Every record a test creates starts with this prefix, so it can be found and cleaned up. */
export const QA_PREFIX = 'qa-test-';

export function uniqueName(label: string) {
  const suffix = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  return `${QA_PREFIX}${label}-${suffix}`;
}

export const LOCALES = ['en', 'ar'] as const;
export type Locale = (typeof LOCALES)[number];

export const PUBLIC_ROUTES = [
  '/',
  '/about',
  '/contact',
  '/faq',
  '/for-employers',
  '/jobs',
  '/privacy-policy',
  '/terms-conditions',
] as const;
