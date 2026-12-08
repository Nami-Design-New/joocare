'use client';

import { useFormatter, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { Button } from '@/shared/components/ui/button';
import { getCompanyProfileHref, MISSING_API_VALUE } from '../constants';
import { useToggleFollowCompany } from '../hooks/useToggleFollowCompany';
import type { FollowedCompany } from '../types/company-follow.types';
import FollowAvatar from './FollowAvatar';
import FollowCompanyButton from './FollowCompanyButton';

type FollowingCompanyCardProps = {
  company: FollowedCompany;
  onUnfollow: () => void;
};

export default function FollowingCompanyCard({
  company,
  onUnfollow,
}: FollowingCompanyCardProps) {
  const t = useTranslations('companyFollow');
  const format = useFormatter();
  const follow = useToggleFollowCompany({
    companyId: company.id,
    initialIsFollowing: true,
    onFollowChange: (isFollowing) => {
      if (!isFollowing) onUnfollow();
    },
  });

  const openJobs =
    company.openJobsCount === null
      ? MISSING_API_VALUE
      : format.number(company.openJobsCount);

  return (
    <article className="flex flex-col gap-4 rounded-2xl bg-card p-2 sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <FollowAvatar
          name={company.name}
          image={company.image}
          className="size-20 shrink-0 rounded-xl"
          fallbackClassName="text-2xl"
        />
        <div className="flex min-w-0 flex-col gap-1">
          <h3 className="truncate text-lg font-semibold text-secondary">
            {company.name}
          </h3>
          <p className="text-muted-foreground">
            {company.typeLabel ?? MISSING_API_VALUE}
          </p>
          <p className="text-sm text-muted-foreground">
            {t('following-since', {
              date: company.followedAt ?? MISSING_API_VALUE,
            })}
            {' · '}
            {t('open-jobs', { count: openJobs })}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-3 sm:pe-1">
        <FollowCompanyButton
          isFollowing={follow.isFollowing}
          isPending={follow.isPending}
          onToggle={follow.toggleFollow}
          className="flex-1 sm:flex-none"
        />
        <Button
          asChild
          variant="outline"
          className="h-10 flex-1 rounded-full px-5 text-sm font-normal sm:flex-none"
        >
          <Link href={getCompanyProfileHref(company.id)}>
            {t('view-profile')}
          </Link>
        </Button>
      </div>
    </article>
  );
}
