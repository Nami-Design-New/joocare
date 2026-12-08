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
        'flex items-center gap-4 rounded-2xl border bg-card px-5 py-3',
        className,
      )}
    >
      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent text-primary">
        <UsersRound aria-hidden className="size-5" />
      </span>
      <div className="flex flex-col leading-tight">
        {followersQuery.isPending ? (
          <Skeleton className="h-6 w-14" />
        ) : (
          <span className="text-xl font-semibold text-secondary">
            {format.number(followersQuery.data.total)}
          </span>
        )}
        <span className="text-sm text-muted-foreground">
          {t('followers-label', {
            count: followersQuery.data?.total ?? 0,
          })}
        </span>
      </div>
      <Button
        asChild
        variant="outline"
        className="ms-2 h-10 rounded-full px-5 text-sm font-normal"
      >
        <Link href={COMPANY_FOLLOWERS_ROUTE}>{t('view-all')}</Link>
      </Button>
    </div>
  );
}
