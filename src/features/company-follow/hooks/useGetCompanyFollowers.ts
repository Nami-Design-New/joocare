'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { COMPANY_FOLLOWERS_QUERY_KEY } from '../constants';
import { getCompanyFollowers } from '../services/company-follow-service';
import { useFollowRequestOptions } from './useFollowRequestOptions';

export function useGetCompanyFollowers(page: number) {
  const { token, locale } = useFollowRequestOptions();

  return useQuery({
    queryKey: [COMPANY_FOLLOWERS_QUERY_KEY, locale, page],
    queryFn: () => getCompanyFollowers(page, { token, locale }),
    enabled: Boolean(token),
    placeholderData: keepPreviousData,
  });
}
