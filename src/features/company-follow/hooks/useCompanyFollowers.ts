'use client';

import { useState } from 'react';
import { useLocale } from 'next-intl';
import { FOLLOW_PAGE_SIZE } from '../constants';
import { useGetCompanyFollowers } from './useGetCompanyFollowers';

export function useCompanyFollowers() {
  const locale = useLocale();
  const [currentPage, setCurrentPage] = useState(1);
  const followersQuery = useGetCompanyFollowers(currentPage);

  return {
    direction: locale === 'ar' ? ('rtl' as const) : ('ltr' as const),
    followers: followersQuery.data?.items ?? [],
    total: followersQuery.data?.total ?? 0,
    pageSize: followersQuery.data?.perPage ?? FOLLOW_PAGE_SIZE,
    currentPage,
    isLoading: followersQuery.isPending,
    isError: followersQuery.isError,
    error: followersQuery.error,
    retry: () => void followersQuery.refetch(),
    setCurrentPage,
  };
}
