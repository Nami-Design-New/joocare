'use client';

import { useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { RESPONSIBILITY_MAX_LENGTH } from '../constants';
import { createCvBuilderSchema } from '../validation/cv-builder-schema';

// CV builder schema with translated messages (shared by the wizard and the add-item modals).
export function useCvBuilderSchema() {
  const t = useTranslations('candidatePage.buildCv.errors');

  return useMemo(
    () =>
      createCvBuilderSchema({
        required: t('required'),
        responsibilityMax: t('max-length', {
          max: RESPONSIBILITY_MAX_LENGTH,
        }),
        minAge: t('min-age'),
        futureDate: t('future-date'),
        invalidPhone: t('invalid-phone'),
        invalidEmail: t('invalid-email'),
        invalidUrl: t('invalid-url'),
        invalidGpa: t('invalid-gpa'),
        skillsRequired: t('skills-required'),
      }),
    [t],
  );
}
