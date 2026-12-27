'use client';

import { useQuery } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { useLocale } from 'next-intl';
import { getCvBuilderService } from '../services/cv-builder-service';

export const cvBuilderQueryKey = (locale: string) =>
  ['candidate-cv-builder', locale] as const;

export function useGetCvBuilder({
  enabled = true,
}: { enabled?: boolean } = {}) {
  const locale = useLocale();
  const { data: session, status } = useSession();
  const token = session?.accessToken ?? '';
  const isEnabled = enabled && Boolean(token);

  const query = useQuery({
    queryKey: cvBuilderQueryKey(locale),
    queryFn: () => getCvBuilderService({ locale, token }),
    enabled: isEnabled,
    // The app turns refetchOnMount off globally; refetch when stale so the
    // landing shows steps saved in the wizard.
    refetchOnMount: true,
  });

  return {
    ...query,
    // Also while outdated cached data is refetched on mount, so the CV and the
    // edit form never start from the values before the last save.
    isLoading:
      status === 'loading' ||
      (isEnabled &&
        (query.isPending || (query.isFetching && !query.isFetchedAfterMount))),
  };
}
