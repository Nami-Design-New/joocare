'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { useLocale, useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { getActiveAccessToken } from '@/features/auth/lib/get-active-access-token';
import { saveCvBuilderStepService } from '../services/cv-builder-service';
import type { CvBuilderValues } from '../types/cv-builder.types';
import {
  CvStepPayloadError,
  buildCvStepPayload,
} from '../utils/cv-step-payloads';
import { suggestedCvSummaryQueryKey } from './useGetSuggestedCvSummary';

type SaveStepInput = {
  step: number;
  values: CvBuilderValues;
  /** The step's values the server already has, to clear emptied fields. */
  saved?: Partial<CvBuilderValues>;
};

export function useSaveCvBuilderStep() {
  const locale = useLocale();
  const t = useTranslations('candidatePage.buildCv');
  const { data: session } = useSession();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ step, values, saved }: SaveStepInput) => {
      const token = await getActiveAccessToken(session?.accessToken);
      if (!token) throw new Error(t('save-errors.session-expired'));
      return saveCvBuilderStepService({
        locale,
        token,
        step,
        payload: buildCvStepPayload(step, values, saved),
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
      toast.success(t('save-success'));
    },
    onError: (error) => {
      toast.error(
        error instanceof CvStepPayloadError
          ? t('save-errors.invalid-selection')
          : error instanceof Error && error.message
            ? error.message
            : t('save-errors.generic'),
      );
    },
  });
}
