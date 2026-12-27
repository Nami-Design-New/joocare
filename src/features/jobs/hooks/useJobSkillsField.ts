'use client';

import { useMemo, useState } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import useGetSkills from '@/shared/hooks/useGetSkills';
import { OTHER_OPTION_VALUE } from '../constants';
import type { JobDetails } from '../types/jobs.types';
import type { JobFormData } from '../validation/job-post-schema';
import { useRecommendedSkills } from './useRecommendedSkills';
import { useSkillLabels } from './useSkillLabels';

// Skills search + recommendations for the job title picked in step 1.
export function useJobSkillsField(existingJob?: JobDetails | null) {
  const { control } = useFormContext<JobFormData>();
  const [search, setSearch] = useState('');
  // Labels of picked skills, kept after the search results change and after step 2 unmounts.
  const pickedLabels = useSkillLabels();
  const jobTitle = useWatch({ control, name: 'title' }) ?? '';
  const jobTitleId = jobTitle === OTHER_OPTION_VALUE ? '' : jobTitle;
  const selected = useWatch({ control, name: 'skills' }) ?? [];

  // Manual skill selection stays available for custom job titles as well.
  const query = useGetSkills(search);
  const options = query.skills.map((item) => ({
    label: item.title,
    value: String(item.id),
  }));
  const existingOptions = useMemo(
    () =>
      (existingJob?.skills ?? []).map((skill) => ({
        label: skill.title,
        value: String(skill.id),
      })),
    [existingJob],
  );
  const recommended = useRecommendedSkills(jobTitleId, selected);

  const knownLabels = useMemo(() => {
    const map = new Map<string, string>();
    [...existingOptions, ...recommended.options, ...options].forEach((option) =>
      map.set(option.value, option.label),
    );
    return map;
  }, [existingOptions, recommended.options, options]);

  const getLabel = (value: string) =>
    knownLabels.get(value) ?? pickedLabels.labels[value] ?? value;

  const rememberLabels = (values: string[]) =>
    pickedLabels.remember(
      values.flatMap((value): Array<[string, string]> => {
        const label = knownLabels.get(value);
        return label && pickedLabels.labels[value] !== label
          ? [[value, label]]
          : [];
      }),
    );

  const showRecommended = Boolean(jobTitleId);
  // Skills shown in Recommended Skills are left out of the dropdown, so no skill is offered twice.
  const recommendedShown = new Set(
    showRecommended ? recommended.visible.map((option) => option.value) : [],
  );
  const dropdownOptions = options.filter(
    (option) => !recommendedShown.has(option.value),
  );

  return {
    options,
    dropdownOptions,
    existingOptions,
    recommended,
    showRecommended,
    setSearch,
    query,
    getLabel,
    rememberLabels,
  };
}
