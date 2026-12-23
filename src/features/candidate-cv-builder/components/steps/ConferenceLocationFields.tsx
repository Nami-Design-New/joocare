'use client';

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useFormContext, useWatch } from 'react-hook-form';
import type { Option } from '@/shared/components/SelectInputField';
import useGetCitiesByCountryId from '@/shared/hooks/useGetCitiesByCountryId';
import useGetCountries from '@/shared/hooks/useGetCountries';
import { toCountryOptions } from '@/shared/lib/country-options';
import type { CvBuilderValues } from '../../types/cv-builder.types';
import CvSelectField from '../fields/CvSelectField';

type ConferenceLocationFieldsProps = {
  index: number;
};

const isLookupId = (value: string) => /^\d+$/.test(value);

// Keeps the chosen value listed while the loaded options don't include it. A
// saved location only has names, so it replaces the option with the same name.
function withSavedOption(options: Option[], value: string, label?: string) {
  return value && label && !options.some((option) => option.value === value)
    ? [{ value, label }, ...options.filter((option) => option.label !== label)]
    : options;
}

// Country of a conference, and the cities of that country.
export default function ConferenceLocationFields({
  index,
}: ConferenceLocationFieldsProps) {
  const t = useTranslations('candidatePage.buildCv.conferences');
  const { setValue } = useFormContext<CvBuilderValues>();
  const path = `conferences.items.${index}` as const;
  const conference = useWatch<CvBuilderValues, typeof path>({ name: path });
  const [countrySearch, setCountrySearch] = useState('');
  const [citySearch, setCitySearch] = useState('');
  const country = conference?.country ?? '';
  const countries = useGetCountries(countrySearch);
  // A saved country is looked up by name to load its cities (a short name like
  // "الإمارات" counts when it matches one country only).
  const savedCountry = useGetCountries(isLookupId(country) ? '' : country);
  const savedMatches = country ? toCountryOptions(savedCountry.countries) : [];
  const countryId = isLookupId(country)
    ? country
    : (
        savedMatches.find(
          (option) => option.label.toLowerCase() === country.toLowerCase(),
        ) ?? (savedMatches.length === 1 ? savedMatches[0] : undefined)
      )?.value;
  const cities = useGetCitiesByCountryId(Number(countryId ?? 0), citySearch);
  const countryOptions = useMemo(
    () => toCountryOptions(countries.countries),
    [countries.countries],
  );
  const cityOptions = useMemo(
    () => toCountryOptions(cities.cities),
    [cities.cities],
  );

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <CvSelectField
        name={`${path}.country`}
        label={t('country')}
        placeholder={t('country-placeholder')}
        options={withSavedOption(
          countryOptions,
          country,
          conference?.countryLabel,
        )}
        disabled={countries.isLoading && !countrySearch}
        onSelectionChange={(option) => {
          setValue(`${path}.countryLabel`, option?.label ?? '');
          setValue(`${path}.city`, '');
          setValue(`${path}.cityLabel`, '');
        }}
        withSearchInput
        onSearchChange={setCountrySearch}
        clearable
        onReachEnd={() => void countries.fetchNextPage()}
        hasNextPage={countries.hasNextPage}
        isFetchingNextPage={countries.isFetchingNextPage}
      />
      <CvSelectField
        name={`${path}.city`}
        label={t('city')}
        placeholder={t('city-placeholder')}
        options={withSavedOption(
          cityOptions,
          conference?.city ?? '',
          conference?.cityLabel,
        )}
        disabled={!countryId || (cities.isLoading && !citySearch)}
        onSelectionChange={(option) =>
          setValue(`${path}.cityLabel`, option?.label ?? '')
        }
        withSearchInput
        onSearchChange={setCitySearch}
        clearable
        onReachEnd={() => void cities.fetchNextPage()}
        hasNextPage={cities.hasNextPage}
        isFetchingNextPage={cities.isFetchingNextPage}
      />
    </div>
  );
}
