'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { COMPANY_FOLLOWERS_QUERY_KEY } from '../constants';
import { getCompanyFollowers } from '../services/company-follow-service';
import type { CompanyFollowersFilters } from '../types/company-follow.types';
import { useFollowRequestOptions } from './useFollowRequestOptions';

export function useGetCompanyFollowers(filters: CompanyFollowersFilters) {
  const { token, locale } = useFollowRequestOptions();

  return useQuery({
    queryKey: [
      COMPANY_FOLLOWERS_QUERY_KEY,
      locale,
      filters.page,
      filters.countryId,
    ],
    queryFn: () => getCompanyFollowers(filters, { token, locale }),
    enabled: Boolean(token),
    placeholderData: keepPreviousData,
  });
}
