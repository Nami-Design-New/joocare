'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocale } from 'next-intl';

type SkillLabels = Record<string, string>;

const skillLabelsQueryKey = (locale: string) =>
  ['job-skill-labels', locale] as const;

// Names of the skills picked in the job form, by skill id. Kept in the query cache (not
// component state) so they survive step 2 unmounting; the skills API cannot look skills up by id.
export function useSkillLabels() {
  const locale = useLocale();
  const queryClient = useQueryClient();
  const { data: labels } = useQuery({
    queryKey: skillLabelsQueryKey(locale),
    queryFn: (): SkillLabels => ({}),
    initialData: {},
    staleTime: Infinity,
    gcTime: Infinity,
  });

  const remember = (entries: Array<[string, string]>) => {
    if (!entries.length) return;
    queryClient.setQueryData<SkillLabels>(
      skillLabelsQueryKey(locale),
      (current) => ({ ...current, ...Object.fromEntries(entries) }),
    );
  };

  return { labels, remember };
}
