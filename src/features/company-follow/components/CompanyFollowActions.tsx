'use client';

import { useFormatter, useTranslations } from 'next-intl';
import { cn } from '@/shared/lib/utils';
import { MISSING_API_VALUE } from '../constants';
import FollowCompanyButton from './FollowCompanyButton';

type CompanyFollowActionsProps = {
  /** `null` when the API does not return the count. */
  followersCount: number | null;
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
      <div className="flex flex-col items-end leading-tight">
        <span className="text-lg font-semibold text-secondary">
          {followersCount === null
            ? MISSING_API_VALUE
            : format.number(followersCount)}
        </span>
        <span className="text-xs text-muted-foreground">{t('followers')}</span>
      </div>
      {canFollow ? (
        <FollowCompanyButton
          isFollowing={isFollowing}
          isPending={isPending}
          onToggle={onToggle}
        />
      ) : null}
    </div>
  );
}
