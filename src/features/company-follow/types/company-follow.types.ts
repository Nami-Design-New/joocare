// Laravel page: rows in `data`, paging fields beside it.
export type ApiLaravelPage<T> = {
  data: T[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
};

export type ApiFollowedCompany = {
  id: number;
  name: string | null;
  image: string | null;
  employer_type_id: number | null;
};

export type ApiCompanyFollower = {
  id: number;
  name: string;
  email: string;
  image: string | null;
  is_pinned: boolean;
};

export type ApiToggleFollowResult = {
  is_following: boolean;
};

// `null` marks a value the API does not return yet: the UI shows a placeholder.
export type FollowedCompany = {
  id: number;
  name: string;
  image: string | null;
  typeLabel: string | null;
  followedAt: string | null;
  openJobsCount: number | null;
};

export type CompanyFollower = {
  id: number;
  name: string;
  image: string | null;
  specialty: string | null;
  location: string | null;
  followedAt: string | null;
};

export type FollowPage<T> = {
  items: T[];
  total: number;
  perPage: number;
};

export type FollowingCompaniesFilters = {
  page: number;
  search: string;
};

export type CompanyFollowersFilters = {
  page: number;
  /** Empty for every country. */
  countryId: string;
};

export type FollowRequestOptions = {
  token: string;
  locale: string;
};
