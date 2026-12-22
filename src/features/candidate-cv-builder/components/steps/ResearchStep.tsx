'use client';

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useFormContext, useWatch } from 'react-hook-form';
import type { Option } from '@/shared/components/SelectInputField';
import useGetCountries from '@/shared/hooks/useGetCountries';
import { toCountryOptions } from '@/shared/lib/country-options';
import { PUBLICATION_YEAR_OPTIONS } from '../../constants/cv-builder-options';
import type { CvBuilderValues } from '../../types/cv-builder.types';
import { emptyPublication } from '../../utils/cv-builder-defaults';
import CvSelectField from '../fields/CvSelectField';
import CvTextField from '../fields/CvTextField';
import CvStepCard from '../wizard/CvStepCard';
import CvSwitchEntries from '../wizard/CvSwitchEntries';

type CvPublication = CvBuilderValues['research']['items'][number];

// Keeps a saved country listed (by its label) before the lookup page that has it loads.
function withSavedCountry(options: Option[], publication?: CvPublication) {
  const value = publication?.country;
  const label = publication?.countryLabel;
  return value && label && !options.some((option) => option.value === value)
    ? [{ value, label }, ...options]
    : options;
}

// Step 9: research papers and publications (optional).
export default function ResearchStep() {
  const t = useTranslations('candidatePage.buildCv.research');
  const { control, setValue } = useFormContext<CvBuilderValues>();
  const publications = useWatch({ control, name: 'research.items' });
  const [countrySearch, setCountrySearch] = useState('');
  const countries = useGetCountries(countrySearch);
  const countryOptions = useMemo(
    () => toCountryOptions(countries.countries),
    [countries.countries],
  );

  return (
    <CvStepCard title={t('title')} description={t('description')}>
      <CvSwitchEntries
        section="research"
        title={t('toggle')}
        description={t('toggle-description')}
        addLabel={t('add')}
        removeLabel={t('remove')}
        createItem={emptyPublication}
        renderFields={(index) => (
          <>
            <CvTextField
              name={`research.items.${index}.title`}
              label={t('subject')}
              placeholder={t('subject-placeholder')}
            />
            <div className="grid gap-5 sm:grid-cols-2">
              <CvTextField
                name={`research.items.${index}.link`}
                type="url"
                label={t('link')}
                placeholder={t('link-placeholder')}
              />
              <CvSelectField
                name={`research.items.${index}.country`}
                label={t('country')}
                placeholder={t('country-placeholder')}
                options={withSavedCountry(countryOptions, publications[index])}
                disabled={countries.isLoading}
                // The CV shows the country name, so it is kept with the id.
                onSelectionChange={(option) =>
                  setValue(
                    `research.items.${index}.countryLabel`,
                    option?.label ?? '',
                  )
                }
                withSearchInput
                onSearchChange={setCountrySearch}
                clearable
                onReachEnd={() => void countries.fetchNextPage()}
                hasNextPage={countries.hasNextPage}
                isFetchingNextPage={countries.isFetchingNextPage}
              />
            </div>
            <CvSelectField
              name={`research.items.${index}.year`}
              label={t('year')}
              placeholder={t('year-placeholder')}
              options={PUBLICATION_YEAR_OPTIONS}
              withSearchInput
              clearable
            />
          </>
        )}
      />
    </CvStepCard>
  );
}
