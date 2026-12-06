'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import SearchInput from '@/shared/components/SearchInput';
import useGetCountries from '@/shared/hooks/useGetCountries';
import { SelectInputField } from '@/shared/components/SelectInputField';
import { Button } from '@/shared/components/ui/button';
import { AI_MATCH_LICENSES } from '../../constants';
import type { AiTalentMatchState } from '../../hooks/useAiTalentMatch';

type AiTalentMatchFiltersProps = {
  aiMatch: AiTalentMatchState;
};

const SELECT_CLASS = 'bg-card h-13 border-0';

export default function AiTalentMatchFilters({
  aiMatch,
}: AiTalentMatchFiltersProps) {
  const t = useTranslations('companyPage.candidates.ai-match');
  const [countrySearch, setCountrySearch] = useState('');
  const { countries, hasNextPage, fetchNextPage, isFetchingNextPage } =
    useGetCountries(countrySearch);

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto]">
      <SearchInput
        value={aiMatch.searchInput}
        onChange={(event) => aiMatch.setSearchInput(event.target.value)}
        placeholder={t('search-placeholder')}
        iconClassName="size-4.5"
        className="ps-11"
      />
      <SelectInputField
        id="ai-match-country"
        aria-label={t('location')}
        placeholder={t('location')}
        withSearchInput
        onSearchChange={setCountrySearch}
        options={countries.map((country) => ({
          value: String(country.id),
          label: country.name,
        }))}
        onReachEnd={() => fetchNextPage()}
        hasNextPage={!!hasNextPage}
        isFetchingNextPage={isFetchingNextPage}
        value={aiMatch.filters.country}
        onChange={(value) => aiMatch.setFilter('country', value)}
        className={SELECT_CLASS}
      />
      <SelectInputField
        id="ai-match-license"
        aria-label={t('license')}
        placeholder={t('license')}
        options={AI_MATCH_LICENSES.map((license) => ({
          value: license,
          label: t(`licenses.${license}`),
        }))}
        value={aiMatch.filters.license}
        onChange={(value) => aiMatch.setFilter('license', value)}
        className={SELECT_CLASS}
      />
      <Button
        type="button"
        variant="destructive"
        disabled={!aiMatch.hasFilters}
        onClick={aiMatch.reset}
        className="h-13 rounded-full px-6"
      >
        {t('reset')}
      </Button>
    </div>
  );
}
