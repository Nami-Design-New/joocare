'use client';

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import type { Control } from 'react-hook-form';
import useGetSeniorityLevels from '@/shared/hooks/useGetSeniorityLevels';
import { toLookupOptions } from '@/features/candidate-profile/utils/lookup-options';
import type { TJobPreferencesSchema } from '../../validation/job-preferences-schema';
import MultiSelectChipsField from '@/shared/components/MultiSelectChipsField';
import type { Option } from '@/shared/components/SelectInputField';

type SeniorityLevelsFieldProps = {
  control: Control<TJobPreferencesSchema>;
  jobFunctionIds: string[];
  portalContainer: HTMLElement | null;
  savedOptions: Option[];
};

// Seniority levels belong to role categories, so the chosen job functions narrow
// the list. With none chosen, every level is available.
export default function SeniorityLevelsField({
  control,
  jobFunctionIds,
  portalContainer,
  savedOptions,
}: SeniorityLevelsFieldProps) {
  const t = useTranslations('candidatePage.aiJobMatch.preferences');
  const [search, setSearch] = useState('');
  const roleCategoryIds = useMemo(
    () => jobFunctionIds.map(Number),
    [jobFunctionIds],
  );
  const {
    seniorityLevels,
    isLoading,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useGetSeniorityLevels(search, roleCategoryIds, {
    allWhenNoCategory: true,
  });
  const options = useMemo(() => {
    const levelOptions = toLookupOptions(seniorityLevels);
    const loadedValues = new Set(levelOptions.map((option) => option.value));

    return [
      ...levelOptions,
      ...savedOptions.filter((option) => !loadedValues.has(option.value)),
    ];
  }, [seniorityLevels, savedOptions]);

  return (
    <MultiSelectChipsField
      control={control}
      name="seniorityLevelIds"
      label={t('seniority-level')}
      placeholder={isLoading ? t('loading') : t('seniority-placeholder')}
      options={options}
      disabled={isLoading}
      portalContainer={portalContainer}
      searchPlaceholder={t('search')}
      onSearchChange={setSearch}
      onReachEnd={() => void fetchNextPage()}
      hasNextPage={hasNextPage}
      isFetchingNextPage={isFetchingNextPage}
    />
  );
}
