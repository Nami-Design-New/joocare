'use client';

import { useQuery } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { useLocale } from 'next-intl';
import { getRecommendedJobsService } from '../services/recommended-jobs-service';

export const RECOMMENDED_JOBS_QUERY_KEY = 'candidate-recommended-jobs';

export const recommendedJobsQueryKey = (locale: string, page: number) => [
  RECOMMENDED_JOBS_QUERY_KEY,
  locale,
  page,
];

export default function useGetRecommendedJobs(page: number, enabled: boolean) {
  const locale = useLocale();
  const { data: session, status } = useSession();
  const token = session?.accessToken ?? '';

  return useQuery({
    queryKey: recommendedJobsQueryKey(locale, page),
    queryFn: () => getRecommendedJobsService({ locale, token, page }),
    enabled: enabled && status === 'authenticated' && Boolean(token),
    // Applying happens on the job details page; refetch stale jobs on return.
    refetchOnMount: true,
  });
}
