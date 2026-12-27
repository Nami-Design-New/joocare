'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { useLocale, useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { getActiveAccessToken } from '@/features/auth/lib/get-active-access-token';
import { CV_BUILDER_STEPS } from '../constants';
import { deleteCvDraftService } from '../services/cv-builder-service';
import { mapCvBuilderRemoteData } from '../utils/cv-builder-response';
import { cvBuilderQueryKey } from './useGetCvBuilder';

export function useDeleteCvDraft() {
  const locale = useLocale();
  const t = useTranslations('candidatePage.buildCv');
  const { data: session } = useSession();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const token = await getActiveAccessToken(session?.accessToken);
      if (!token) {
        throw new Error(t('save-errors.session-expired'));
      }
      return deleteCvDraftService({ locale, token });
    },
    onSuccess: () => {
      // The CV is gone: store the empty state instead of refetching `/cv`
      // (it would answer 404), then refresh the profile's `has_cv`.
      queryClient.setQueryData(
        cvBuilderQueryKey(locale),
        mapCvBuilderRemoteData(null, null, CV_BUILDER_STEPS.length, locale),
      );
      void queryClient.invalidateQueries({
        queryKey: ['candidate-profile', locale],
      });
      toast.success(t('delete-success'));
    },
    onError: (error) => {
      toast.error(
        error instanceof Error && error.message
          ? error.message
          : t('delete-error'),
      );
    },
  });
}
