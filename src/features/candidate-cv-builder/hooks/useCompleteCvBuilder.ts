'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { useLocale, useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { getActiveAccessToken } from '@/features/auth/lib/get-active-access-token';
import { completeCvBuilderService } from '../services/cv-builder-service';
import { cvBuilderQueryKey } from './useGetCvBuilder';

export function useCompleteCvBuilder() {
  const locale = useLocale();
  const t = useTranslations('candidatePage.buildCv');
  const { data: session } = useSession();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const token = await getActiveAccessToken(session?.accessToken);
      if (!token) throw new Error(t('save-errors.session-expired'));
      return completeCvBuilderService({ locale, token });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: cvBuilderQueryKey(locale),
        refetchType: 'none',
      });
      void queryClient.invalidateQueries({
        queryKey: ['candidate-profile', locale],
      });
    },
    onError: (error) => {
      toast.error(
        error instanceof Error && error.message
          ? error.message
          : t('view.apply-error'),
      );
    },
  });
}
