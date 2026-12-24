import { getUserApiUrl } from '@/shared/lib/api-endpoints';
import { apiFetch, type ApiFetchResponse } from '@/shared/lib/fetch-manager';
import type { CompanyLookup } from '../types/ai-job-match.types';

type RequestOptions = {
  locale: string;
  token: string;
  page: number;
  search: string;
};

// The API puts the pagination beside `data`, not inside it.
type CompaniesResponse = ApiFetchResponse<CompanyLookup[]> & {
  next_page_url?: string | null;
};

export type CompanyLookupPage = {
  companies: CompanyLookup[];
  nextPage: number | undefined;
};

function getNextPage(nextPageUrl: string | null | undefined) {
  if (!nextPageUrl) return undefined;

  const page = Number(new URL(nextPageUrl).searchParams.get('page'));
  return Number.isFinite(page) && page > 0 ? page : undefined;
}

export async function getCompanyLookupService({
  locale,
  token,
  page,
  search,
}: RequestOptions): Promise<CompanyLookupPage> {
  const params = new URLSearchParams({
    pagination: 'on',
    limit_per_page: '10',
    page: String(page),
  });

  if (search.trim()) {
    params.set('search', search.trim());
  }

  const result = await apiFetch<CompanyLookup[]>(
    `${getUserApiUrl()}/companies?${params.toString()}`,
    { locale, token, cache: 'no-store' },
  );
  const response: CompaniesResponse | null = result.data;

  if (!result.ok || !response?.data) {
    throw new Error(result.message ?? '');
  }

  return {
    companies: response.data,
    nextPage: getNextPage(response.next_page_url),
  };
}
