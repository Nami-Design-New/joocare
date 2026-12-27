'use client';

import { UsersRound } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { Button } from '@/shared/components/ui/button';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { cn } from '@/shared/lib/utils';
import { COMPANY_FOLLOWERS_ROUTE } from '../constants';
import { useGetCompanyFollowers } from '../hooks/useGetCompanyFollowers';

type FollowersSummaryCardProps = {
  className?: string;
};

// Followers count on the employer's own company profile.
export default function FollowersSummaryCard({
  className,
}: FollowersSummaryCardProps) {
  const t = useTranslations('companyFollow');
  const format = useFormatter();
  const followersQuery = useGetCompanyFollowers({ page: 1, countryId: '' });

  if (followersQuery.isError) return null;

  return (
    <div
      className={cn(
        'flex items-center gap-2.5 rounded-2xl border bg-card px-3 py-2.5 sm:gap-4 sm:px-5 sm:py-3',
        className,
      )}
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent text-primary sm:size-11">
        <UsersRound aria-hidden className="size-4 sm:size-5" />
      </span>
      <div className="flex min-w-0 flex-col leading-tight">
        {followersQuery.isPending ? (
          <Skeleton className="h-5 w-12 sm:h-6 sm:w-14" />
        ) : (
          <span className="text-center text-lg font-semibold text-secondary sm:text-xl">
            {format.number(followersQuery.data.total)}
          </span>
        )}
        <span className="truncate text-xs text-muted-foreground sm:text-sm">
          {t('followers-label', {
            count: followersQuery.data?.total ?? 0,
          })}
        </span>
      </div>
      <Button
        asChild
        variant="outline"
        className="ms-auto h-8 shrink-0 rounded-full px-3 text-xs font-normal sm:h-10 sm:px-5 sm:text-sm"
      >
        <Link href={COMPANY_FOLLOWERS_ROUTE}>{t('view-all')}</Link>
      </Button>
    </div>
  );
}
