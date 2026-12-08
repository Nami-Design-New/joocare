'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { FOLLOWING_COMPANIES_QUERY_KEY } from '../constants';
import { getFollowingCompanies } from '../services/company-follow-service';
import type { FollowingCompaniesFilters } from '../types/company-follow.types';
import { useFollowRequestOptions } from './useFollowRequestOptions';

export function useGetFollowingCompanies(filters: FollowingCompaniesFilters) {
  const { token, locale } = useFollowRequestOptions();

  return useQuery({
    queryKey: [
      FOLLOWING_COMPANIES_QUERY_KEY,
      locale,
      filters.page,
      filters.search,
    ],
    queryFn: () => getFollowingCompanies(filters, { token, locale }),
    enabled: Boolean(token),
    placeholderData: keepPreviousData,
  });
}
