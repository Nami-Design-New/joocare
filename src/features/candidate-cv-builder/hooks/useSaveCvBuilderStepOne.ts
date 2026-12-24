'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { useLocale, useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { getActiveAccessToken } from '@/features/auth/lib/get-active-access-token';
import { saveCvBuilderStepOneService } from '../services/cv-builder-service';
import type {
  CvBuilderValues,
  CvStepOnePayload,
} from '../types/cv-builder.types';
import { optionalText } from '../utils/cv-step-payloads';
import { suggestedCvSummaryQueryKey } from './useGetSuggestedCvSummary';

function toId(value: string, message: string) {
  const id = Number(value);

  if (!Number.isInteger(id) || id <= 0) {
    throw new Error(message);
  }

  return id;
}

function createPayload(
  personal: CvBuilderValues['personal'],
  photoChanged: boolean,
  savedMaritalStatus: string | undefined,
  invalidLocationMessage: string,
): CvStepOnePayload {
  const photo = personal.photo.trim();

  return {
    name: personal.fullName.trim(),
    // A changed photo is either a new upload or a removed one.
    ...(photoChanged
      ? photo
        ? { image: photo }
        : { delete_image: true }
      : {}),
    // The backend represents nationality with the selected country ID.
    nationality_id: toId(personal.nationality, invalidLocationMessage),
    ...(personal.yearOfBirth ? { birth_date: personal.yearOfBirth } : {}),
    marital_status: optionalText(
      personal.maritalStatus.toLowerCase(),
      savedMaritalStatus,
    ),
    country_id: toId(personal.country, invalidLocationMessage),
    city_id: toId(personal.city, invalidLocationMessage),
    languages: personal.languages
      .filter(({ language, proficiency }) => language && proficiency)
      .map(({ language, proficiency }) => ({
        language,
        proficiency_level: proficiency.toLowerCase(),
      })),
  };
}

export function useSaveCvBuilderStepOne() {
  const locale = useLocale();
  const t = useTranslations('candidatePage.buildCv');
  const { data: session } = useSession();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      personal,
      photoChanged,
      savedMaritalStatus,
    }: {
      personal: CvBuilderValues['personal'];
      photoChanged: boolean;
      savedMaritalStatus?: string;
    }) => {
      const token = await getActiveAccessToken(session?.accessToken);

      if (!token) {
        throw new Error(t('save-errors.session-expired'));
      }

      return saveCvBuilderStepOneService({
        locale,
        token,
        payload: createPayload(
          personal,
          photoChanged,
          savedMaritalStatus,
          t('save-errors.invalid-location'),
        ),
      });
    },
    onSuccess: () => {
      // Mark stale only: the wizard keeps its own form state, and the landing
      // refetches the CV when it mounts.
      void queryClient.invalidateQueries({
        queryKey: ['candidate-cv-builder', locale],
        refetchType: 'none',
      });
      // The suggested summary is built from the saved steps.
      void queryClient.invalidateQueries({
        queryKey: suggestedCvSummaryQueryKey(locale),
        refetchType: 'none',
      });
      // Step one creates the CV, which turns the profile's `cv_builder.has_cv` on.
      void queryClient.invalidateQueries({
        queryKey: ['candidate-profile', locale],
      });
      toast.success(t('save-success'));
    },
    onError: (error) => {
      toast.error(
        error instanceof Error && error.message
          ? error.message
          : t('save-errors.step-one'),
      );
    },
  });
}
