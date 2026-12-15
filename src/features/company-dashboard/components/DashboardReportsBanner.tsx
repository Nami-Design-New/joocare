import { Loader2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/shared/components/ui/button';
import { cn } from '@/shared/lib/utils';
import { DASHBOARD_EXPORT_ENABLED } from '../constants/dashboard-config';
import DashboardIcon from './DashboardIcon';

type DashboardReportsBannerProps = {
  onExport: () => void;
  isExporting: boolean;
  disabled?: boolean;
};

export default function DashboardReportsBanner({
  onExport,
  isExporting,
  disabled = false,
}: DashboardReportsBannerProps) {
  const t = useTranslations('companyPage.dashboard.design');
  return (
    <section className="flex min-h-22 flex-wrap items-center gap-4 rounded-2xl bg-card px-6 py-5 lg:flex-nowrap">
      <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-dashboard-primary/8">
        <DashboardIcon name="report" width={24} />
      </span>
      <div className="min-w-0 flex-1 basis-56">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-base leading-5 font-semibold text-secondary">
            {t('reports-title')}
          </h2>
          {DASHBOARD_EXPORT_ENABLED ? null : (
            <span className="rounded-full border border-warning/50 bg-warning-bg px-2.5 py-0.5 text-xs leading-4 text-dashboard-coming">
              {t('coming-soon')}
            </span>
          )}
        </div>
        <p className="mt-1.5 text-sm leading-4.5 text-muted-foreground">
          {t('reports-description')}
        </p>
      </div>
      <Button
        type="button"
        disabled={!DASHBOARD_EXPORT_ENABLED || disabled || isExporting}
        aria-busy={isExporting}
        onClick={onExport}
        className={cn(
          'h-9.5 gap-2 rounded-full px-4.5 text-sm',
          !DASHBOARD_EXPORT_ENABLED &&
            'bg-muted text-muted-foreground disabled:opacity-50',
        )}
      >
        {isExporting ? (
          <Loader2 aria-hidden="true" className="size-4 animate-spin" />
        ) : (
          <DashboardIcon
            name="download"
            width={16}
            className={cn(DASHBOARD_EXPORT_ENABLED && 'brightness-0 invert')}
          />
        )}
        {t(isExporting ? 'exporting-report' : 'export-report')}
      </Button>
    </section>
  );
}
