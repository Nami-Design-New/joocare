'use client';

import { useTranslations } from 'next-intl';
import { getCandidateProfileHref } from '@/features/company-projects/utils/candidate-profile-href';
import { Link } from '@/i18n/navigation';
import DataTable, {
  type DataTableColumn,
} from '@/shared/components/common/DataTable';
import { Button } from '@/shared/components/ui/button';
import { MISSING_API_VALUE } from '../constants';
import type { CompanyFollower } from '../types/company-follow.types';
import FollowAvatar from './FollowAvatar';

type CompanyFollowersTableProps = {
  followers: CompanyFollower[];
  direction: 'ltr' | 'rtl';
};

export default function CompanyFollowersTable({
  followers,
  direction,
}: CompanyFollowersTableProps) {
  const t = useTranslations('companyFollow');
  const columns: DataTableColumn<CompanyFollower>[] = [
    {
      id: 'name',
      header: t('columns.name'),
      headerClassName: 'min-w-56 text-start',
      cellClassName: 'max-w-64 text-start',
      renderCell: (follower) => (
        <div className="flex items-center gap-3">
          <FollowAvatar
            name={follower.name}
            image={follower.image}
            className="size-9"
            fallbackClassName="text-xs"
          />
          <span className="truncate font-medium">{follower.name}</span>
        </div>
      ),
    },
    {
      id: 'specialty',
      header: t('columns.specialty'),
      headerClassName: 'min-w-40',
      cellClassName: 'min-w-40',
      renderCell: (follower) => follower.specialty ?? MISSING_API_VALUE,
    },
    {
      id: 'location',
      header: t('columns.location'),
      headerClassName: 'min-w-36',
      cellClassName: 'min-w-36',
      renderCell: (follower) => follower.location ?? MISSING_API_VALUE,
    },
    {
      id: 'followed-on',
      header: t('columns.followed-on'),
      headerClassName: 'min-w-32',
      cellClassName: 'min-w-32 whitespace-nowrap',
      renderCell: (follower) => follower.followedAt ?? MISSING_API_VALUE,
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
            aria-label={`${t('view-profile')} ${follower.name}`}
          >
            {t('view-profile')}
          </Link>
        </Button>
      ),
    },
  ];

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
