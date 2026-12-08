'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useCountryLookup } from '@/features/candidate-additional-info/hooks/useLookupOptions';
import { SelectInputField } from '@/shared/components/SelectInputField';

type FollowersCountryFilterProps = {
  value: string;
  onChange: (countryId: string) => void;
};

// Country dropdown that filters the followers list (`country_id`).
export default function FollowersCountryFilter({
  value,
  onChange,
}: FollowersCountryFilterProps) {
  const t = useTranslations('companyFollow');
  const [search, setSearch] = useState('');
  const { isError, disabled, ...lookup } = useCountryLookup(search);

  return (
    <SelectInputField
      id="followers-country-filter"
      aria-label={t('filter-country')}
      placeholder={t('all-countries')}
      {...lookup}
      disabled={disabled}
      error={isError ? t('countries-load-failed') : undefined}
      withSearchInput
      searchPlaceholder={t('search-country')}
      onSearchChange={setSearch}
      clearOptionLabel={t('all-countries')}
      allowDeselect
      value={value}
      onChange={onChange}
      containerStyles="w-full sm:w-80"
      className="h-13 rounded-full bg-card"
    />
  );
}
