import { useMutation } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { useLocale } from 'next-intl';
import { generateJobDescription } from '../services/ai-jd-builder-service';
import type { GenerateJobDescriptionPayload } from '../types/job-steps.types';

export function useGenerateJobDescription() {
  const locale = useLocale();
  const { data: session } = useSession();

  return useMutation({
    mutationFn: (payload: GenerateJobDescriptionPayload) =>
      generateJobDescription(payload, {
        token: session?.accessToken ?? '',
        locale,
      }),
  });
}
