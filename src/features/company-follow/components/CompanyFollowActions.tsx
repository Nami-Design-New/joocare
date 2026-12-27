'use client';

import { useFormatter, useTranslations } from 'next-intl';
import { cn } from '@/shared/lib/utils';
import type { ApiValue } from '../types/company-follow.types';
import { formatApiValue } from '../utils/format-api-value';
import FollowCompanyButton from './FollowCompanyButton';

type CompanyFollowActionsProps = {
  followersCount: ApiValue<number>;
  isFollowing: boolean;
  isPending: boolean;
  canFollow: boolean;
  onToggle: () => void;
  className?: string;
};

// Followers count and follow button on the public company profile.
export default function CompanyFollowActions({
  followersCount,
  isFollowing,
  isPending,
  canFollow,
  onToggle,
  className,
}: CompanyFollowActionsProps) {
  const t = useTranslations('companyFollow');
  const format = useFormatter();

  return (
    <div className={cn('flex items-center gap-4', className)}>
      <div className="flex flex-col items-center leading-tight">
        <span className="text-lg font-semibold text-secondary">
          {formatApiValue(followersCount, (count) => format.number(count))}
        </span>
        <span className="text-xs text-muted-foreground">
          {t('followers-label', { count: followersCount ?? 0 })}
        </span>
      </div>
      {canFollow ? (
        <FollowCompanyButton
          isFollowing={isFollowing}
          isPending={isPending}
          onToggle={onToggle}
          className="h-12 px-6 text-base [&_svg:not([class*='size-'])]:size-5"
        />
      ) : null}
    </div>
  );
}
