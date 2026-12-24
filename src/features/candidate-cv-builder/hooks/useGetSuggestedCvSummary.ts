'use client';

import { useQuery } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { useLocale } from 'next-intl';
import { getSuggestedCvSummaryService } from '../services/cv-builder-service';

// Each request writes a new AI summary, so one suggestion per CV is kept for the
// whole visit (until a reload); only "Refresh" asks for a new one.
export function useGetSuggestedCvSummary(cvId: number | null) {
  const locale = useLocale();
  const { data: session } = useSession();
  const token = session?.accessToken;

  return useQuery({
    queryKey: ['cv-suggested-summary', locale, cvId],
    enabled: Boolean(token) && cvId !== null,
    queryFn: () =>
      getSuggestedCvSummaryService({
        locale,
        token: token ?? '',
        cvId: cvId ?? 0,
      }),
    staleTime: Infinity,
    gcTime: Infinity,
  });
}
