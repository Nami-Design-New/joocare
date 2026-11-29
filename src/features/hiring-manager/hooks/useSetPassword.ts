'use client';

import { useMutation } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { useRouter } from '@/i18n/navigation';
import { HIRING_MANAGER_ROUTES } from '../constants/hiring-manager-routes';
import { setPasswordService } from '../services/set-password-service';

export function useSetPassword(token: string) {
  const locale = useLocale();
  const router = useRouter();
  const t = useTranslations('authPage.pages.create-password');

  return useMutation({
    mutationFn: (password: string) =>
      setPasswordService({ password, token, locale }),
    onSuccess: (message) => {
      toast.success(message || t('success'));
      router.replace(HIRING_MANAGER_ROUTES.login);
    },
    onError: (error: Error) => {
      toast.error(error.message || t('failed'));
    },
  });
}
