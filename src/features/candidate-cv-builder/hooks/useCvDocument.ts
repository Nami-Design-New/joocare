'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useLanguageLookup } from '@/features/candidate-additional-info/hooks/useLookupOptions';
import useGetExperiences from '@/shared/hooks/useGetExperiences';
import type { CvBuilderValues } from '../types/cv-builder.types';
import { toCvDocument } from '../utils/cv-to-document';

// Builds the shared CV document from wizard values, with translated labels.
// `isReady`: the language and experience names have loaded (or failed), so the document can
// be stored as a PDF without missing them.
export function useCvDocument(values: CvBuilderValues) {
  const t = useTranslations('candidatePage.buildCv.document');
  const locale = useLocale();
  const languages = useLanguageLookup('');
  const languageNames = new Map(
    languages.options.map((option) => [option.value, option.label]),
  );

  // A saved CV only returns the id of the years of experience.
  const { jobProfile } = values;
  const experiences = useGetExperiences();
  const experienceLabel =
    jobProfile.experienceLabel ||
    experiences.experiences.find(
      (item) => String(item.id) === jobProfile.yearsOfExperience,
    )?.title;

  const cv = toCvDocument(
    { ...values, jobProfile: { ...jobProfile, experienceLabel } },
    {
      present: t('present'),
      freshGraduate: t('fresh-graduate'),
      professionalProfile: t('professional-profile'),
      professionalStrengths: t('professional-strengths'),
      specialty: (value) => t('specialty', { value }),
      subspecialty: (value) => t('subspecialty', { value }),
      licensed: t('licensed'),
      licensedAs: (value) => t('licensed-as', { value }),
      availableNow: t('available-now'),
      languageName: (code) => languageNames.get(code) ?? code,
    },
    locale,
  );

  return {
    cv,
    isReady:
      (!languages.disabled || languages.isError) && !experiences.isPending,
  };
}
