'use client';

import { useState } from 'react';
import { useUrlFilters } from '@/shared/hooks/useUrlFilters';
import { PIPELINE_FILTER_KEYS, PIPELINE_FILTER_LABEL_KEYS } from '../constants';
import type { PipelineFilterKey } from '../types/job-candidates.types';
import { usePipelineFilterOptions } from './usePipelineFilterOptions';

type PipelineFiltersDraft = Record<PipelineFilterKey, string>;

function readDraft(get: (key: string) => string) {
  return Object.fromEntries(
    PIPELINE_FILTER_KEYS.map((key) => [key, get(key)]),
  ) as PipelineFiltersDraft;
}

// The filters popup's draft. It starts from the URL filters and is only
// written back to the URL on apply.
export function usePipelineFiltersForm(onApplied: () => void) {
  const { get, update } = useUrlFilters();
  const options = usePipelineFilterOptions();
  const [draft, setDraft] = useState(() => readDraft(get));
  // Names of the selected id filters, shown on the candidates page chips.
  const labelSources = {
    country_id: options.countries,
    nationality_id: options.countries,
    recruiter_id: options.recruiters,
    assessment_id: options.assessments,
  } as const;

  const getLabelPatch = () =>
    Object.fromEntries(
      (Object.keys(labelSources) as (keyof typeof labelSources)[]).map(
        (key) => {
          const labelKey = PIPELINE_FILTER_LABEL_KEYS[key];
          // Keep the current label when the option isn't loaded yet (paged lists).
          const label =
            labelSources[key].find((option) => option.value === draft[key])
              ?.label ?? (draft[key] === get(key) ? get(labelKey) : '');
          return [labelKey, draft[key] ? label : ''];
        },
      ),
    );

  return {
    options,
    draft,
    updateDraft: (key: PipelineFilterKey, value: string) =>
      setDraft((current) => ({ ...current, [key]: value })),
    resetAll: () => setDraft(readDraft(() => '')),
    applyFilters: () => {
      update({
        ...Object.fromEntries(
          PIPELINE_FILTER_KEYS.map((key) => [key, draft[key].trim()]),
        ),
        ...getLabelPatch(),
        page: null,
      });
      onApplied();
    },
  };
}
