'use client';

import { useMutation } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { useLocale, useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { downloadFile } from '@/shared/lib/download-file';
import { exportCompanyDashboardService } from '../services/company-dashboard-service';
import type { DashboardMonths } from '../index.type';

type ExportDashboardParams = {
  months: DashboardMonths;
  recruitersMonth: string;
};

export function useExportDashboard() {
  const t = useTranslations('companyPage.dashboard.design');
  const locale = useLocale();
  const { data: session } = useSession();

  return useMutation({
    mutationFn: async ({ months, recruitersMonth }: ExportDashboardParams) => {
      const file = await exportCompanyDashboardService({
        token: session?.accessToken ?? '',
        locale,
        months,
        recruitersMonth,
      });
      const objectUrl = window.URL.createObjectURL(file);
      downloadFile(objectUrl, `dashboard-report-${recruitersMonth}.xlsx`);
      window.setTimeout(() => window.URL.revokeObjectURL(objectUrl), 1000);
    },
    onError: (error) => {
      toast.error(error.message || t('export-failed'));
    },
  });
}
