'use client';

import { useMutation } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { useLocale } from 'next-intl';
import { analyzeCvAtsService } from '../services/cv-ats-analysis-service';

export function useAnalyzeCvAts() {
  const locale = useLocale();
  const { data: session } = useSession();
  const token = session?.accessToken ?? '';

  return useMutation({
    mutationFn: (cvPath: string) =>
      analyzeCvAtsService(cvPath, { locale, token }),
  });
}
