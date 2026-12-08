import { getCompanyApiUrl, getUserApiUrl } from '@/shared/lib/api-endpoints';
import { apiFetch, type ApiFetchResponse } from '@/shared/lib/fetch-manager';
import { FOLLOW_PAGE_SIZE } from '../constants';
import type {
  ApiCompanyFollower,
  ApiFollowedCompany,
  ApiLaravelPage,
  ApiToggleFollowResult,
  CompanyFollower,
  CompanyFollowersFilters,
  FollowedCompany,
  FollowingCompaniesFilters,
  FollowPage,
  FollowRequestOptions,
} from '../types/company-follow.types';

type ApiPageResponse<T> = ApiFetchResponse<T[]> &
  Partial<Omit<ApiLaravelPage<T>, 'data'>>;

function createPageParams(page: number) {
  return new URLSearchParams({
    pagination: 'on',
    limit_per_page: String(FOLLOW_PAGE_SIZE),
    page: String(page),
  });
}

export async function toggleCompanyFollow(
  companyId: number,
  { token, locale }: FollowRequestOptions,
): Promise<boolean> {
  const { ok, data, message } = await apiFetch<ApiToggleFollowResult>(
    `${getUserApiUrl()}/companies/${companyId}/toggle-follow`,
    { method: 'POST', token, locale, body: new FormData() },
  );
  if (!ok || !data?.data) {
    throw new Error(message || 'Failed to update follow status.');
  }
  return data.data.is_following;
}

export async function getFollowingCompanies(
  { page, search }: FollowingCompaniesFilters,
  { token, locale }: FollowRequestOptions,
): Promise<FollowPage<FollowedCompany>> {
  const params = createPageParams(page);
  const trimmedSearch = search.trim();
  if (trimmedSearch) params.set('search', trimmedSearch);

  const { ok, data, message } = await apiFetch<ApiFollowedCompany[]>(
    `${getUserApiUrl()}/following-companies?${params.toString()}`,
    { method: 'GET', token, locale },
  );
  if (!ok || !data) {
    throw new Error(message || 'Failed to load followed companies.');
  }

  const pageData: ApiPageResponse<ApiFollowedCompany> = data;
  return {
    items: (pageData.data ?? []).map(mapFollowedCompany),
    total: pageData.total ?? 0,
    perPage: pageData.per_page ?? FOLLOW_PAGE_SIZE,
  };
}

export async function getCompanyFollowers(
  { page, countryId }: CompanyFollowersFilters,
  { token, locale }: FollowRequestOptions,
): Promise<FollowPage<CompanyFollower>> {
  const params = createPageParams(page);
  if (countryId) params.set('country_id', countryId);

  const { ok, data, message } = await apiFetch<ApiCompanyFollower[]>(
    `${getCompanyApiUrl()}/followers?${params.toString()}`,
    { method: 'GET', token, locale },
  );
  if (!ok || !data) throw new Error(message || 'Failed to load followers.');

  const pageData: ApiPageResponse<ApiCompanyFollower> = data;
  return {
    items: (pageData.data ?? []).map(mapCompanyFollower),
    total: pageData.total ?? 0,
    perPage: pageData.per_page ?? FOLLOW_PAGE_SIZE,
  };
}

// The list does not return the company type title, the follow date or the
// open jobs count yet.
function mapFollowedCompany(company: ApiFollowedCompany): FollowedCompany {
  return {
    id: company.id,
    name: company.name ?? '',
    image: company.image,
    typeLabel: null,
    followedAt: null,
    openJobsCount: null,
  };
}

// The list does not return the specialty, location or follow date yet.
function mapCompanyFollower(follower: ApiCompanyFollower): CompanyFollower {
  return {
    id: follower.id,
    name: follower.name,
    image: follower.image,
    specialty: null,
    location: null,
    followedAt: null,
  };
}
