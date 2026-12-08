export const FOLLOW_PAGE_SIZE = 10;
export const FOLLOW_SKELETON_ROWS = 4;

// Shown in place of a field the API does not send at all.
export const MISSING_API_VALUE = '#';
// Shown in place of a field the API sends as `null` (or empty).
export const EMPTY_API_VALUE = '-';

export const FOLLOWING_COMPANIES_QUERY_KEY = 'following-companies';
export const COMPANY_FOLLOWERS_QUERY_KEY = 'company-followers';

export const COMPANY_FOLLOWERS_ROUTE = '/company/company-profile/followers';
export const CANDIDATE_PROFILE_PATH = '/company/candidate-profile';
export const EXPLORE_JOBS_ROUTE = '/jobs';

// Figma icon, rendered as a mask so it follows the text color.
export const FOLLOWING_COMPANIES_ICON =
  '/assets/icons/following-companies-solid.svg';

export function getCompanyProfileHref(companyId: number) {
  return `/shared-company-profile/${companyId}`;
}
