'use client';

import { useTranslations } from 'next-intl';
import { getCandidateProfileHref } from '@/features/company-projects/utils/candidate-profile-href';
import { Link } from '@/i18n/navigation';
import DataTable, {
  type DataTableColumn,
} from '@/shared/components/common/DataTable';
import { Button } from '@/shared/components/ui/button';
import type { CompanyFollower } from '../types/company-follow.types';
import { formatApiValue } from '../utils/format-api-value';
import FollowAvatar from './FollowAvatar';

type CompanyFollowersTableProps = {
  followers: CompanyFollower[];
  direction: 'ltr' | 'rtl';
  /** Hides the profile column for roles that cannot open candidate profiles. */
  canViewProfile: boolean;
};

export default function CompanyFollowersTable({
  followers,
  direction,
  canViewProfile,
}: CompanyFollowersTableProps) {
  const t = useTranslations('companyFollow');
  const allColumns: DataTableColumn<CompanyFollower>[] = [
    {
      id: 'name',
      header: t('columns.name'),
      headerClassName: 'min-w-56 text-start',
      cellClassName: 'max-w-64 text-start',
      renderCell: (follower) => (
        <div className="flex items-center gap-3">
          <FollowAvatar
            name={follower.name ?? ''}
            image={follower.image}
            className="size-9"
            fallbackClassName="text-xs"
          />
          <span className="truncate font-medium">
            {formatApiValue(follower.name)}
          </span>
        </div>
      ),
    },
    {
      id: 'job-title',
      header: t('columns.job-title'),
      headerClassName: 'min-w-40',
      cellClassName: 'min-w-40',
      renderCell: (follower) => formatApiValue(follower.jobTitle),
    },
    {
      id: 'location',
      header: t('columns.location'),
      headerClassName: 'min-w-36',
      cellClassName: 'min-w-36',
      renderCell: (follower) => formatApiValue(follower.location),
    },
    {
      id: 'followed-on',
      header: t('columns.followed-on'),
      headerClassName: 'min-w-32',
      cellClassName: 'min-w-32 whitespace-nowrap',
      renderCell: (follower) => formatApiValue(follower.followedAt),
    },
    {
      id: 'profile',
      header: t('columns.profile'),
      headerClassName: 'min-w-36',
      cellClassName: 'min-w-36',
      renderCell: (follower) => (
        <Button
          asChild
          variant="outline"
          className="h-10 rounded-full px-5 text-sm font-normal"
        >
          <Link
            href={getCandidateProfileHref(follower.id)}
            aria-label={`${t('view-profile')} ${follower.name ?? ''}`.trim()}
          >
            {t('view-profile')}
          </Link>
        </Button>
      ),
    },
  ];
  const columns = canViewProfile
    ? allColumns
    : allColumns.filter((column) => column.id !== 'profile');

  return (
    <div className="rounded-2xl bg-card p-2 sm:p-4">
      <DataTable
        columns={columns}
        data={followers}
        getRowKey={(follower) => follower.id}
        dir={direction}
        ariaLabel={t('followers')}
        containerClassName="rounded-xl"
        className="min-w-[860px] [&_td]:py-4 [&_td]:text-[15px] [&_th]:bg-muted [&_th]:text-base"
        rowClassName="border-b border-border last:border-0"
      />
    </div>
  );
}
