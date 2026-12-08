'use client';

import { useState } from 'react';
import { useLocale } from 'next-intl';
import { useCompanyAccess } from '@/features/company/hooks/useCompanyAccess';
import { CANDIDATE_PROFILE_PATH, FOLLOW_PAGE_SIZE } from '../constants';
import { useGetCompanyFollowers } from './useGetCompanyFollowers';

export function useCompanyFollowers() {
  const locale = useLocale();
  const access = useCompanyAccess();
  const [currentPage, setCurrentPage] = useState(1);
  const [countryId, setCountryId] = useState('');
  const followersQuery = useGetCompanyFollowers({
    page: currentPage,
    countryId,
  });

  return {
    direction: locale === 'ar' ? ('rtl' as const) : ('ltr' as const),
    followers: followersQuery.data?.items ?? [],
    total: followersQuery.data?.total ?? 0,
    pageSize: followersQuery.data?.perPage ?? FOLLOW_PAGE_SIZE,
    currentPage,
    countryId,
    hasFilter: Boolean(countryId),
    // Every role but the hiring manager sees followers; only some of them
    // can open a candidate profile.
    canViewProfile: access.canAccess(CANDIDATE_PROFILE_PATH),
    isLoading: followersQuery.isPending,
    isError: followersQuery.isError,
    error: followersQuery.error,
    retry: () => void followersQuery.refetch(),
    setCurrentPage,
    setCountryId: (value: string) => {
      setCountryId(value);
      setCurrentPage(1);
    },
  };
}
