'use client';

import { useFormatter, useTranslations } from 'next-intl';
import { CustomPagination } from '@/shared/components/CustomPagination';
import EmptyDataState from '@/shared/components/EmptyDataState';
import RouteErrorFallback from '@/shared/components/RouteErrorFallback';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { FOLLOW_SKELETON_ROWS } from '../constants';
import { useCompanyFollowers } from '../hooks/useCompanyFollowers';
import CompanyFollowersTable from './CompanyFollowersTable';
// import FollowersCountryFilter from './FollowersCountryFilter';

export default function CompanyFollowersPage() {
  const t = useTranslations('companyFollow');
  const format = useFormatter();
  const followers = useCompanyFollowers();

  if (followers.isError) {
    return (
      <RouteErrorFallback
        error={followers.error ?? new Error(t('followers-load-failed'))}
        reset={followers.retry}
        title={t('load-failed-title')}
        description={t('followers-load-failed')}
        retryLabel={t('retry')}
      />
    );
  }

  const renderFollowers = () => {
    if (followers.isLoading) {
      return (
        <div className="flex flex-col gap-2 rounded-2xl bg-card p-4">
          {Array.from({ length: FOLLOW_SKELETON_ROWS }, (_, index) => (
            <Skeleton key={index} className="h-14 rounded-lg" />
          ))}
        </div>
      );
    }

    if (!followers.followers.length) {
      return (
        <EmptyDataState
          titleText={
            followers.hasFilter
              ? t('no-followers-in-country')
              : t('no-followers')
          }
        />
      );
    }

    return (
      <>
        <CompanyFollowersTable
          followers={followers.followers}
          direction={followers.direction}
          canViewProfile={followers.canViewProfile}
        />
        {followers.total > followers.pageSize ? (
          <CustomPagination
            currentPage={followers.currentPage}
            totalItems={followers.total}
            pageSize={followers.pageSize}
            onPageChange={followers.setCurrentPage}
            statusPosition="start"
            className="md:justify-start"
          />
        ) : null}
      </>
    );
  };

  return (
    <section className="flex flex-col gap-6 lg:mt-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="flex items-baseline gap-2 text-2xl font-semibold text-muted-foreground sm:text-3xl">
          {followers.isLoading ? (
            <Skeleton className="h-8 w-16" />
          ) : (
            <span className="text-3xl font-bold text-secondary sm:text-4xl">
              {format.number(followers.total)}
            </span>
          )}
          {t('followers-label', { count: followers.total })}
        </h1>
        {/* <FollowersCountryFilter
          value={followers.countryId}
          onChange={followers.setCountryId}
        /> */}
      </div>
      {renderFollowers()}
    </section>
  );
}
