'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { useLocale, useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { getActiveAccessToken } from '@/features/auth/lib/get-active-access-token';
import { storeUploadedFile } from '@/shared/services/store-uploaded-file-service';
import { uploadCvBuilderCvService } from '../services/cv-builder-service';
import { createCvPdf } from '../utils/cv-pdf';
import { cvBuilderQueryKey } from './useGetCvBuilder';

type UploadCvBuilderCvVariables = {
  /** The rendered CV preview; it is turned into the PDF that gets stored. */
  element: HTMLElement;
  fileName: string;
};

// Stores the CV shown in the preview as a PDF (under `images/...`), then
// registers that path on the CV so applications can use it.
export function useUploadCvBuilderCv() {
  const locale = useLocale();
  const t = useTranslations('candidatePage.buildCv');
  const { data: session } = useSession();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ element, fileName }: UploadCvBuilderCvVariables) => {
      const token = await getActiveAccessToken(session?.accessToken);

      if (!token) throw new Error(t('save-errors.session-expired'));

      const pdf = await createCvPdf(element);
      const file = new File([pdf], fileName, { type: 'application/pdf' });
      const stored = await storeUploadedFile({ file, locale });

      return uploadCvBuilderCvService({ locale, token, cvPath: stored.path });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: cvBuilderQueryKey(locale),
        refetchType: 'none',
      });
      // The profile's `cv_builder.has_cv` changes once the CV file is stored.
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
