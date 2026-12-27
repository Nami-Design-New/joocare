// AdSense slot ids, one per ad unit in the AdSense account. An empty id hides that ad.
export const AD_SLOTS = {
  jobsListInFeed: '',
  jobsListSidebar: '',
  jobDetailsSidebar: '',
  jobDetailsBottom: '',
  homePage: '',
} as const;

export const JOBS_LIST_AD_INTERVAL = 6;

// Matches Tailwind's default `lg` breakpoint.
export const DESKTOP_MEDIA_QUERY = '(min-width: 1024px)';
