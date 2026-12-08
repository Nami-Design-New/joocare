'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { CustomPagination } from '@/shared/components/CustomPagination';
import EmptyDataState from '@/shared/components/EmptyDataState';
import RouteErrorFallback from '@/shared/components/RouteErrorFallback';
import { Button } from '@/shared/components/ui/button';
import { Skeleton } from '@/shared/components/ui/skeleton';
import {
  EXPLORE_JOBS_ROUTE,
  FOLLOW_SKELETON_ROWS,
  FOLLOWING_COMPANIES_ICON,
} from '../constants';
import { useFollowingCompanies } from '../hooks/useFollowingCompanies';
import FollowingCompaniesSearch from './FollowingCompaniesSearch';
import FollowingCompanyCard from './FollowingCompanyCard';

export default function FollowingCompaniesPage() {
  const t = useTranslations('companyFollow');
  const following = useFollowingCompanies();

  if (following.isError) {
    return (
      <RouteErrorFallback
        error={following.error ?? new Error(t('load-failed'))}
        reset={following.retry}
        title={t('load-failed-title')}
        description={t('load-failed')}
        retryLabel={t('retry')}
      />
    );
  }

  const renderCompanies = () => {
    if (following.isLoading) {
      return (
        <div className="flex flex-col gap-3">
          {Array.from({ length: FOLLOW_SKELETON_ROWS }, (_, index) => (
            <Skeleton key={index} className="h-24 rounded-2xl" />
          ))}
        </div>
      );
    }

    if (!following.companies.length) {
      if (following.hasSearch) {
        return <EmptyDataState titleText={t('no-search-results')} />;
      }
      return (
        <EmptyDataState
          titleText={t('empty-title')}
          description={t('empty-description')}
          icon={
            <span className="flex size-20 items-center justify-center rounded-full bg-accent text-primary">
              <span
                aria-hidden
                className="block size-9 bg-current mask-contain mask-center mask-no-repeat"
                style={{ maskImage: `url(${FOLLOWING_COMPANIES_ICON})` }}
              />
            </span>
          }
          action={
            <Button
              asChild
              className="h-10 rounded-full px-5 hover:bg-primary/90"
            >
              <Link href={EXPLORE_JOBS_ROUTE}>{t('explore-jobs')}</Link>
            </Button>
          }
        />
      );
    }

    return (
      <>
        <ul className="flex flex-col gap-3">
          {following.companies.map((company) => (
            <li key={company.id}>
              <FollowingCompanyCard
                company={company}
                onUnfollow={following.handleUnfollow}
              />
            </li>
          ))}
        </ul>
        {following.total > following.pageSize ? (
          <CustomPagination
            currentPage={following.currentPage}
            totalItems={following.total}
            pageSize={following.pageSize}
            onPageChange={following.setCurrentPage}
            statusPosition="start"
            className="md:justify-between"
          />
        ) : null}
      </>
    );
  };

  // Nothing to search before the candidate follows a company.
  const showSearch =
    following.isLoading ||
    following.hasSearch ||
    following.companies.length > 0;

  return (
    <section className="flex flex-col gap-6">
      {showSearch ? (
        <FollowingCompaniesSearch
          value={following.searchInput}
          onChange={following.setSearchInput}
          onSubmit={following.submitSearch}
        />
      ) : null}
      {renderCompanies()}
    </section>
  );
}
