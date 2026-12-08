'use client';

import { useState } from 'react';
import { FOLLOW_PAGE_SIZE } from '../constants';
import { useGetFollowingCompanies } from './useGetFollowingCompanies';

export function useFollowingCompanies() {
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const companiesQuery = useGetFollowingCompanies({
    page: currentPage,
    search,
  });
  const companies = companiesQuery.data?.items ?? [];

  return {
    companies,
    total: companiesQuery.data?.total ?? 0,
    pageSize: companiesQuery.data?.perPage ?? FOLLOW_PAGE_SIZE,
    currentPage,
    isLoading: companiesQuery.isPending,
    isError: companiesQuery.isError,
    error: companiesQuery.error,
    retry: () => void companiesQuery.refetch(),
    hasSearch: Boolean(search),
    searchInput,
    setSearchInput,
    setCurrentPage,
    submitSearch: () => {
      setSearch(searchInput.trim());
      setCurrentPage(1);
    },
    // The unfollowed company leaves the list: step back from an emptied page.
    handleUnfollow: () => {
      if (companies.length === 1 && currentPage > 1) {
        setCurrentPage(currentPage - 1);
      }
    },
  };
}
