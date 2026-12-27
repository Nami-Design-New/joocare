'use client';

import { useEffect, useState } from 'react';
import {
  keepPreviousData,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { useLocale } from 'next-intl';
import { useUrlFilters } from '@/shared/hooks/useUrlFilters';
import { useToggleCandidatePin } from '@/shared/hooks/useToggleCandidatePin';
import { getHttpErrorMessage } from '@/shared/lib/http-error';
import {
  AI_MATCH_QUERY_KEY,
  AI_TALENT_MATCH_PAGE_SIZE,
  JOB_SEARCH_DEBOUNCE_MS,
} from '../constants';
import { getAiTalentMatch } from '../services/ai-talent-match-service';
import type {
  AiTalentMatchFilters,
  AiTalentMatchPage,
} from '../types/job-candidates.types';

const FILTER_KEYS = ['search', 'country', 'license'] as const;
type AiMatchFilterKey = (typeof FILTER_KEYS)[number];

// AI Talent Match tab of a job: the filters live in the URL.
export function useAiTalentMatch(jobId: number) {
  const locale = useLocale();
  const { data: session } = useSession();
  const token = session?.accessToken;
  const queryClient = useQueryClient();
  const { get, getPage, update } = useUrlFilters();
  const filters: AiTalentMatchFilters = {
    search: get('search'),
    country: get('country'),
    license: get('license'),
  };
  const page = getPage();
  const [searchInput, setSearchInput] = useState(filters.search);

  // Typing updates the URL (and the request) after a short pause.
  useEffect(() => {
    if (searchInput.trim() === filters.search) return;
    const timer = window.setTimeout(
      () => update({ search: searchInput.trim(), page: null }),
      JOB_SEARCH_DEBOUNCE_MS,
    );
    return () => window.clearTimeout(timer);
  }, [searchInput, filters.search, update]);
  const hasFilters = FILTER_KEYS.some((key) => filters[key]);

  const query = useQuery({
    queryKey: [AI_MATCH_QUERY_KEY, locale, jobId, page, filters],
    queryFn: () =>
      getAiTalentMatch({ jobId, page, filters, token: token ?? '', locale }),
    enabled: Boolean(token) && Number.isFinite(jobId),
    placeholderData: keepPreviousData,
  });

  const togglePin = useToggleCandidatePin({
    // Show the new star on every cached page without a refetch.
    onToggled: (userId, isPinned) =>
      queryClient.setQueriesData<AiTalentMatchPage>(
        { queryKey: [AI_MATCH_QUERY_KEY] },
        (current) =>
          current && {
            ...current,
            candidates: current.candidates.map((candidate) =>
              candidate.id === userId ? { ...candidate, isPinned } : candidate,
            ),
          },
      ),
  });

  return {
    filters,
    hasFilters,
    setFilter: (key: AiMatchFilterKey, value: string) =>
      update({ [key]: value, page: null }),
    searchInput,
    setSearchInput,
    reset: () => {
      setSearchInput('');
      update({ search: null, country: null, license: null, page: null });
    },
    page,
    setPage: (next: number) => update({ page: next }),
    pageSize: query.data?.perPage ?? AI_TALENT_MATCH_PAGE_SIZE,
    total: query.data?.total ?? 0,
    candidates: query.data?.candidates ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    errorMessage: getHttpErrorMessage(query.error),
    refetch: query.refetch,
    togglePin: (candidate: { id: string }) => togglePin.toggle(candidate.id),
  };
}

export type AiTalentMatchState = ReturnType<typeof useAiTalentMatch>;
