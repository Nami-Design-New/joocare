'use client';

import { useTranslations } from 'next-intl';
import { useGetAllAssessmentOptions } from '@/features/company-assessments/hooks/useGetAllAssessmentOptions';
import { useGetRecruiterOptions } from '@/features/company-recruiter-activity/hooks/useGetRecruiterOptions';
import useGetCountries from '@/shared/hooks/useGetCountries';
import {
  ASSESSMENT_STATUS_FILTERS,
  MEDICAL_LICENSE_VALUES,
} from '../constants';

type CountryOption = { id: number; name: string };

// Select options for the pipeline filters page. Nationality uses the country list (nationality_id is a country id).
export function usePipelineFilterOptions() {
  const t = useTranslations('companyPage.candidates.filters-page');
  const countryQuery = useGetCountries();
  const recruiterQuery = useGetRecruiterOptions();
  const assessmentQuery = useGetAllAssessmentOptions();

  const countries = countryQuery.countries.map((country: CountryOption) => ({
    value: String(country.id),
    label: country.name,
  }));

  return {
    countries,
    countryPaging: {
      hasNextPage: countryQuery.hasNextPage,
      isFetchingNextPage: countryQuery.isFetchingNextPage,
      onReachEnd: () => void countryQuery.fetchNextPage(),
    },
    recruiters: (recruiterQuery.data ?? []).map((recruiter) => ({
      value: String(recruiter.id),
      label: recruiter.name,
    })),
    assessments: assessmentQuery.options,
    assessmentPaging: {
      hasNextPage: assessmentQuery.hasNextPage,
      isFetchingNextPage: assessmentQuery.isFetchingNextPage,
      onReachEnd: () => void assessmentQuery.fetchNextPage(),
    },
    statuses: ASSESSMENT_STATUS_FILTERS.map((value) => ({
      value,
      label: t(`assessment-statuses.${value}`),
    })),
    licenses: MEDICAL_LICENSE_VALUES.map((value) => ({
      value,
      label: t(`licenses.${value}`),
    })),
  };
}

export type PipelineFilterOptions = ReturnType<typeof usePipelineFilterOptions>;
