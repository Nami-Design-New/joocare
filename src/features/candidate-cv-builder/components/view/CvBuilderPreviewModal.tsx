'use client';

import { useTranslations } from 'next-intl';
import { Button } from '@/shared/components/ui/button';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { useGetCvBuilder } from '../../hooks/useGetCvBuilder';
import CvModalFrame from './CvModalFrame';
import CvViewModal from './CvViewModal';

type CvBuilderPreviewModalProps = {
  onOpenChange: (open: boolean) => void;
};

// The candidate's CV builder CV, loaded and shown like "Show CV" on the CV
// builder page, with Download only (used while applying to a job).
export default function CvBuilderPreviewModal({
  onOpenChange,
}: CvBuilderPreviewModalProps) {
  const t = useTranslations('candidatePage.buildCv');
  const { data, isLoading, isError, refetch } = useGetCvBuilder();

  if (data?.values && !isLoading) {
    return (
      <CvViewModal
        values={data.values}
        onOpenChange={onOpenChange}
        showApply={false}
      />
    );
  }

  return (
    <CvModalFrame onOpenChange={onOpenChange} description={t('view.title')}>
      <div className="flex min-h-80 flex-col items-center justify-center gap-4 rounded-2xl bg-card p-6 text-center">
        {isLoading ? (
          <Skeleton className="h-72 w-full rounded-2xl" />
        ) : (
          <>
            <p className="text-sm text-destructive">{t('load-error')}</p>
            {isError && (
              <Button type="button" onClick={() => void refetch()}>
                {t('retry')}
              </Button>
            )}
          </>
        )}
      </div>
    </CvModalFrame>
  );
}
