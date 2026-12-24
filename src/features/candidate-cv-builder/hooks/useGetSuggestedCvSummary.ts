'use client';

import { useQuery } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { useLocale } from 'next-intl';
import { getSuggestedCvSummaryService } from '../services/cv-builder-service';

export const suggestedCvSummaryQueryKey = (locale: string) =>
  ['cv-suggested-summary', locale] as const;

// Each request writes a new summary, so it is fetched once per step visit and
// again only on "Refresh" or after a step save marks it stale.
export function useGetSuggestedCvSummary(cvId: number | null) {
  const locale = useLocale();
  const { data: session } = useSession();
  const token = session?.accessToken;

  return useQuery({
    queryKey: [...suggestedCvSummaryQueryKey(locale), cvId],
    enabled: Boolean(token) && cvId !== null,
    queryFn: () =>
      getSuggestedCvSummaryService({
        locale,
        token: token ?? '',
        cvId: cvId ?? 0,
      }),
    staleTime: Infinity,
    refetchOnMount: true,
  });
}
