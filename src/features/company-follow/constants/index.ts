export const FOLLOW_PAGE_SIZE = 10;
export const FOLLOW_SKELETON_ROWS = 4;

// Shown in place of a value the API does not return yet.
export const MISSING_API_VALUE = '#';

export const FOLLOWING_COMPANIES_QUERY_KEY = 'following-companies';
export const COMPANY_FOLLOWERS_QUERY_KEY = 'company-followers';

export const COMPANY_FOLLOWERS_ROUTE = '/company/company-profile/followers';
export const EXPLORE_JOBS_ROUTE = '/jobs';

export function getCompanyProfileHref(companyId: number) {
  return `/shared-company-profile/${companyId}`;
}
