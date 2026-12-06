'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { PROJECT_CREATE_QUERY_PREFIXES } from '../constants/project-queries';
import { createProject } from '../services/projects-service';
import { useProjectRequestOptions } from './useProjectRequestOptions';

export function useCreateProject() {
  const t = useTranslations('companyPage.projects');
  const queryClient = useQueryClient();
  const { token, locale } = useProjectRequestOptions();

  return useMutation({
    mutationFn: (payload: { name: string; userId?: string }) =>
      createProject(payload, { token, locale }),
    onSuccess: async () => {
      await Promise.all(
        PROJECT_CREATE_QUERY_PREFIXES.map((queryKey) =>
          queryClient.invalidateQueries({ queryKey }),
        ),
      );
    },
    onError: (error: Error) => {
      toast.error(error.message || t('project-save-error'));
    },
  });
}
