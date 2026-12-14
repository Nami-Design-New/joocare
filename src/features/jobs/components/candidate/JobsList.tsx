'use client';

import { buildJobsPagePath } from '@/features/jobs/utils';
import { JobListItem } from '@/features/jobs/types/jobs.types';
import { JobsSearchFilters } from '@/features/jobs/types/index.types';
import AdSlot from '@/shared/components/AdSlot';
import { CustomPagination } from '@/shared/components/CustomPagination';
import EmptyDataState from '@/shared/components/EmptyDataState';
import { AD_SLOTS, JOBS_LIST_AD_INTERVAL } from '@/shared/constants';
import CandidateJobCard from './CandidateJobCard';
import { useTranslations } from 'next-intl';
import { Fragment } from 'react';

type JobsListProps = {
  jobs: JobListItem[];
  currentPage: number;
  totalItems: number;
  pageSize: number;
  locale: string;
  filters: JobsSearchFilters;
};

export default function JobsList({
  jobs,
  currentPage,
  totalItems,
  pageSize,
  locale,
  filters,
}: JobsListProps) {
  const t = useTranslations();
  const buildPageHref = (page: number) =>
    buildJobsPagePath(locale, {
      ...filters,
      page,
    });

  return (
    <>
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {jobs.length > 0 ? (
          jobs.map((job, index) => {
            const position = index + 1;
            const showAd =
              position % JOBS_LIST_AD_INTERVAL === 0 && position < jobs.length;

            return (
              <Fragment key={job.id}>
                <CandidateJobCard job={job} href={`/jobs/${job.id}`} />
                {showAd ? (
                  <AdSlot
                    slotId={AD_SLOTS.jobsListInFeed}
                    className="col-span-full"
                  />
                ) : null}
              </Fragment>
            );
          })
        ) : (
          <EmptyDataState
            title={t('jobsPage.empty-title')}
            description={t('jobsPage.empty-description')}
          />
        )}
      </section>
      {currentPage > 1 || totalItems > pageSize ? (
        <section className="mt-4 w-full">
          <CustomPagination
            currentPage={currentPage}
            totalItems={totalItems}
            pageSize={pageSize}
            getHref={buildPageHref}
            onPageChange={() => undefined}
          />
        </section>
      ) : null}
    </>
  );
}
