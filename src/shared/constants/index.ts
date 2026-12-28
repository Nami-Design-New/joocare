// AdSense slot ids, one per ad unit in the AdSense account. An empty id hides that ad.
export const AD_SLOTS = {
  jobsListSidebar: '8984705317',
  jobDetailsBottom: '7743775835',
  homePage: '5076773564',
} as const;

// Only these hosts serve real ads. Every other host stays in AdSense test mode.
export const ADSENSE_LIVE_HOSTS: readonly string[] = [
  'joocare.com',
  'www.joocare.com',
];

// Matches Tailwind's default `lg` breakpoint.
export const DESKTOP_MEDIA_QUERY = '(min-width: 1024px)';
