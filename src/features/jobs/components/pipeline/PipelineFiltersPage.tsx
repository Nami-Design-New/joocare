'use client';

import { useMemo, useState } from 'react';
import { ArrowLeft, Star } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import type { FormEvent, ReactNode } from 'react';
import { Checkbox } from '@/shared/components/ui/checkbox';
import { InputField } from '@/shared/components/InputField';
import { SelectInputField } from '@/shared/components/SelectInputField';
import SearchInput from '@/shared/components/SearchInput';
import { Button } from '@/shared/components/ui/button';
import { Link, useRouter } from '@/i18n/navigation';
import { useUrlFilters } from '@/shared/hooks/useUrlFilters';
import {
  PIPELINE_FILTER_KEYS,
  PIPELINE_FILTER_LABEL_KEYS,
  STARRED_FILTER_VALUE,
} from '../../constants';
import type { PipelineFilterKey } from '../../types/job-candidates.types';
import { getJobCandidatesHref } from '../../utils';
import { useGetCompanyJob } from '../../hooks/useGetCompanyJob';
import useGetApplicationsCandidates from '../../hooks/useGetApplicationsCandidates';
import { usePipelineFilterOptions } from '../../hooks/usePipelineFilterOptions';
import JobCandidatesHeader from './JobCandidatesHeader';

type PipelineFiltersPageProps = {
  jobId: number;
};

function readDraft(get: (key: string) => string) {
  return Object.fromEntries(
    PIPELINE_FILTER_KEYS.map((key) => [key, get(key)]),
  ) as Record<PipelineFilterKey, string>;
}

export default function PipelineFiltersPage({
  jobId,
}: PipelineFiltersPageProps) {
  const t = useTranslations('companyPage.candidates.filters-page');
  const router = useRouter();
  const searchParams = useSearchParams();
  const { get } = useUrlFilters();
  const { data: job } = useGetCompanyJob(jobId);
  const options = usePipelineFilterOptions();
  const appliedFilters = useMemo(() => readDraft(get), [get]);
  const { data: candidatesPage } = useGetApplicationsCandidates({
    jobId,
    page: 1,
    filters: appliedFilters,
  });
  const [draft, setDraft] = useState(() => readDraft(get));
  // Names of the selected id filters, shown on the candidates page chips.
  const labelSources = {
    country_id: options.countries,
    nationality_id: options.countries,
    recruiter_id: options.recruiters,
    assessment_id: options.assessments,
  } as const;
  const updateDraft = (key: PipelineFilterKey, value: string) =>
    setDraft((current) => ({ ...current, [key]: value }));

  function resetAll() {
    setDraft(readDraft(() => ''));
  }

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams(searchParams.toString());
    [
      ...PIPELINE_FILTER_KEYS,
      ...Object.values(PIPELINE_FILTER_LABEL_KEYS),
      'page',
    ].forEach((key) => params.delete(key));
    PIPELINE_FILTER_KEYS.forEach((key) => {
      const value = draft[key].trim();
      if (value) params.set(key, value);
    });
    (Object.keys(labelSources) as (keyof typeof labelSources)[]).forEach(
      (key) => {
        const labelKey = PIPELINE_FILTER_LABEL_KEYS[key];
        // Keep the current label when the option isn't loaded yet (paged lists).
        const label =
          labelSources[key].find((option) => option.value === draft[key])
            ?.label ?? (draft[key] === get(key) ? get(labelKey) : '');
        if (draft[key] && label) params.set(labelKey, label);
      },
    );
    const query = params.toString();
    router.replace(
      `${getJobCandidatesHref(jobId)}${query ? `?${query}` : ''}`,
      { scroll: false },
    );
  }

  const jobTitle = job?.title ?? job?.job_title?.title ?? t('unknown-job');

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <JobCandidatesHeader jobId={jobId} />
      <Link
        href={`${getJobCandidatesHref(jobId)}${searchParams.size ? `?${searchParams.toString()}` : ''}`}
        className="flex w-fit items-center gap-2 text-sm font-semibold text-primary"
      >
        <ArrowLeft aria-hidden className="size-4 rtl:rotate-180" />
        {t('back')}
      </Link>
      <div>
        <h2 className="text-xl font-semibold text-foreground sm:text-2xl">
          {t('title')}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {t('description', {
            count: candidatesPage?.total ?? 0,
            job: jobTitle,
          })}
        </p>
      </div>

      <form
        onSubmit={applyFilters}
        className="flex flex-col gap-7 rounded-3xl bg-card p-6 md:p-8"
      >
        <section className="flex flex-col gap-4">
          <h3 className="text-base font-semibold text-foreground">
            {t('candidate-details')}
          </h3>
          <div className="grid grid-cols-1 gap-x-4 gap-y-3 md:grid-cols-2">
            <FilterField label={t('name')}>
              <SearchInput
                id="pipeline-filter-name"
                value={draft.name}
                onChange={(event) => updateDraft('name', event.target.value)}
                placeholder={t('search-name')}
                iconClassName="size-4.5"
                className="h-13 border border-border bg-card ps-11 shadow-none"
              />
            </FilterField>
            <FilterField label={t('email')}>
              <SearchInput
                id="pipeline-filter-email"
                value={draft.email}
                onChange={(event) => updateDraft('email', event.target.value)}
                placeholder={t('search-email')}
                iconClassName="size-4.5"
                className="h-13 border border-border bg-card ps-11 shadow-none"
              />
            </FilterField>
            <SelectInputField
              id="pipeline-filter-country"
              label={t('country')}
              placeholder={t('select-country')}
              options={options.countries}
              value={draft.country_id}
              onChange={(value) => updateDraft('country_id', value)}
              withSearchInput
              searchPlaceholder={t('search-countries')}
              {...options.countryPaging}
              className="h-13 border border-border bg-card"
            />
            <SelectInputField
              id="pipeline-filter-nationality"
              label={t('nationality')}
              placeholder={t('select-nationality')}
              options={options.countries}
              value={draft.nationality_id}
              onChange={(value) => updateDraft('nationality_id', value)}
              withSearchInput
              searchPlaceholder={t('search-countries')}
              {...options.countryPaging}
              className="h-13 border border-border bg-card"
            />
            <SelectInputField
              id="pipeline-filter-license"
              label={t('license-status')}
              placeholder={t('select-license-status')}
              options={options.licenses}
              value={draft.medical_license}
              onChange={(value) => updateDraft('medical_license', value)}
              className="h-13 border border-border bg-card"
            />
            <SelectInputField
              id="pipeline-filter-recruiter"
              label={t('recruiter')}
              placeholder={t('select-recruiter')}
              options={options.recruiters}
              value={draft.recruiter_id}
              onChange={(value) => updateDraft('recruiter_id', value)}
              className="h-13 border border-border bg-card"
            />
          </div>
          <label className="flex w-fit cursor-pointer items-center gap-3 font-semibold">
            <Checkbox
              checked={draft.only_pinned === STARRED_FILTER_VALUE}
              onCheckedChange={(checked) =>
                updateDraft(
                  'only_pinned',
                  checked === true ? STARRED_FILTER_VALUE : '',
                )
              }
              aria-label={t('starred-only')}
              className="size-5 rounded-sm"
            />
            <Star aria-hidden className="size-4 fill-warning text-warning" />
            {t('starred-only')}
          </label>
        </section>

        <section className="flex flex-col gap-4 border-t border-border pt-5">
          <div>
            <h3 className="text-base font-semibold text-foreground">
              {t('ai-match-score')}
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {t('score-description')}
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <ScoreField
              id="pipeline-min-score"
              label={t('min-score')}
              placeholder={t('score-min-placeholder')}
              value={draft.min_ai_score}
              onChange={(value) => updateDraft('min_ai_score', value)}
            />
            <ScoreField
              id="pipeline-max-score"
              label={t('max-score')}
              placeholder={t('score-max-placeholder')}
              value={draft.max_ai_score}
              onChange={(value) => updateDraft('max_ai_score', value)}
            />
          </div>
        </section>

        <section className="flex flex-col gap-4 border-t border-border pt-5">
          <h3 className="text-base font-semibold text-foreground">
            {t('assessment')}
          </h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <SelectInputField
              id="pipeline-assessment-status"
              label={t('assessment-status')}
              placeholder={t('all-assessment-statuses')}
              options={options.statuses}
              value={draft.assessment_status}
              onChange={(value) => updateDraft('assessment_status', value)}
              className="h-13 border border-border bg-card"
            />
            <SelectInputField
              id="pipeline-assessment"
              label={t('assessment-name')}
              placeholder={t('all-assessments')}
              options={options.assessments}
              value={draft.assessment_id}
              onChange={(value) => updateDraft('assessment_id', value)}
              {...options.assessmentPaging}
              className="h-13 border border-border bg-card"
            />
            <ScoreField
              id="pipeline-min-assessment-score"
              label={t('min-assessment-score')}
              placeholder={t('assessment-min-placeholder')}
              value={draft.min_score_percent}
              onChange={(value) => updateDraft('min_score_percent', value)}
            />
            <ScoreField
              id="pipeline-max-assessment-score"
              label={t('max-assessment-score')}
              placeholder={t('assessment-max-placeholder')}
              value={draft.max_score_percent}
              onChange={(value) => updateDraft('max_score_percent', value)}
            />
          </div>
        </section>

        <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
          <Button
            type="button"
            variant="outline"
            onClick={resetAll}
            className="h-12 rounded-full px-7"
          >
            {t('reset-all')}
          </Button>
          <Button type="submit" className="h-12 rounded-full px-7">
            {t('apply')}
          </Button>
        </div>
      </form>
    </div>
  );
}

function FilterField({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <span className="px-1 text-sm font-semibold">{label}</span>
      {children}
    </div>
  );
}

function ScoreField({
  id,
  label,
  placeholder,
  value,
  onChange,
}: {
  id: string;
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <InputField
      id={id}
      label={label}
      type="number"
      min={0}
      max={100}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      className="h-13 border border-border bg-card shadow-none"
    />
  );
}
