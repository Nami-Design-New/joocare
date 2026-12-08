// Laravel page: rows in `data`, paging fields beside it.
export type ApiLaravelPage<T> = {
  data: T[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
};

/**
 * A value read from the API: `undefined` when the field is not sent at all,
 * `null` when it is sent empty. The UI shows `#` and `-` for them.
 */
export type ApiValue<T> = T | null | undefined;

type ApiNamedLookup = {
  id: number;
  name: string;
};

// Display fields are optional: the API may not send them yet.
export type ApiFollowedCompany = {
  id: number;
  name?: string | null;
  image: string | null;
  /** Company domain (Hospital, Healthcare Group, ...). */
  domain?: { id: number; title: string | null } | null;
  open_jobs_count?: number | null;
  /** Already formatted by the API in the request locale, e.g. "8 December 2026". */
  followed_at?: string | null;
};

export type ApiCompanyFollower = {
  id: number;
  name?: string | null;
  image: string | null;
  /** Free-text job title; `null` when only `job_title_id` is set. */
  title?: string | null;
  job_title_id?: number | null;
  /** Job title picked from the lookup. */
  job_title?: { id: number; title: string | null } | null;
  country_id?: number | null;
  country?: ApiNamedLookup | null;
  city_id?: number | null;
  city?: ApiNamedLookup | null;
  /** Already formatted by the API in the request locale, e.g. "8 December 2026". */
  followed_at?: string | null;
};

export type ApiToggleFollowResult = {
  is_following: boolean;
};

// See `ApiValue`: `undefined` = not sent (`#`), `null` = sent empty (`-`).
export type FollowedCompany = {
  id: number;
  name: ApiValue<string>;
  image: string | null;
  typeLabel: ApiValue<string>;
  followedAt: ApiValue<string>;
  openJobsCount: ApiValue<number>;
};

export type CompanyFollower = {
  id: number;
  name: ApiValue<string>;
  image: string | null;
  jobTitle: ApiValue<string>;
  location: ApiValue<string>;
  followedAt: ApiValue<string>;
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
