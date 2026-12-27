'use client';

import { useState } from 'react';
import { CHAT_ROUTES } from '@/features/chat/constants';
import CandidateProjectModals from '@/features/company-projects/components/Modals/CandidateProjectModals';
import { useCandidateProjectActions } from '@/features/company-projects/hooks/useCandidateProjectActions';
import TalentCandidatesTable from '@/features/company-talent-database/components/TalentCandidatesTable';
import type { TalentCandidate } from '@/features/company-talent-database/types/talent-database.types';
import { getCandidateProfileHref } from '@/features/company-projects/utils/candidate-profile-href';
import { useRouter } from '@/i18n/navigation';
import { useTranslations } from 'next-intl';
import { CustomPagination } from '@/shared/components/CustomPagination';
import EmptyDataState from '@/shared/components/EmptyDataState';
import { Button } from '@/shared/components/ui/button';
import { Skeleton } from '@/shared/components/ui/skeleton';
import CvFileModal from '@/shared/components/modals/CvFileModal';
import { useAiTalentMatch } from '../../hooks/useAiTalentMatch';
import AiTalentMatchFilters from './AiTalentMatchFilters';
import JobCandidatesTabs from './JobCandidatesTabs';

// AI match rows are real users (`id` is the user id).
const toProjectCandidate = ({ id, name }: TalentCandidate) => ({
  id,
  name,
  userId: id,
});

type AiTalentMatchTabProps = {
  jobId: number;
};

export default function AiTalentMatchTab({ jobId }: AiTalentMatchTabProps) {
  const t = useTranslations('companyPage.candidates.pipeline');
  const router = useRouter();
  const aiMatch = useAiTalentMatch(jobId);
  const projectActions = useCandidateProjectActions();
  const [cvCandidate, setCvCandidate] = useState<TalentCandidate | null>(null);

  return (
    <>
      <div className="flex flex-col gap-4 rounded-3xl bg-muted p-3">
        <JobCandidatesTabs jobId={jobId} activeTab="ai-match" />
        <AiTalentMatchFilters aiMatch={aiMatch} />
      </div>
      {aiMatch.isLoading ? (
        <div className="flex flex-col gap-3 rounded-2xl bg-card p-3" aria-busy>
          {Array.from({ length: 5 }, (_, index) => (
            <Skeleton key={index} className="h-20 w-full rounded-xl" />
          ))}
        </div>
      ) : aiMatch.isError ? (
        <div
          role="alert"
          className="flex flex-col items-center gap-4 rounded-2xl bg-card p-6 text-center sm:p-10"
        >
          <p className="text-destructive">
            {aiMatch.errorMessage || t('load-error')}
          </p>
          <Button variant="outline" onClick={() => aiMatch.refetch()}>
            {t('retry')}
          </Button>
        </div>
      ) : aiMatch.candidates.length ? (
        <>
          <TalentCandidatesTable
            candidates={aiMatch.candidates}
            onTogglePin={aiMatch.togglePin}
            pageOffset={(aiMatch.page - 1) * aiMatch.pageSize}
            getProfileHref={(candidate) =>
              getCandidateProfileHref(candidate.id)
            }
            onViewCv={setCvCandidate}
            onMessage={(candidate) =>
              router.push({
                pathname: CHAT_ROUTES.company,
                query: { conversation: candidate.id },
              })
            }
            onCreateProject={(candidate) =>
              projectActions.openCreate(toProjectCandidate(candidate))
            }
            onLinkProject={(candidate) =>
              projectActions.openLink(toProjectCandidate(candidate))
            }
          />
          <CustomPagination
            totalItems={aiMatch.total}
            pageSize={aiMatch.pageSize}
            currentPage={aiMatch.page}
            onPageChange={aiMatch.setPage}
            statusPosition="start"
            className="justify-start"
          />
        </>
      ) : (
        <EmptyDataState title="companyPage.candidates.pipeline.no-matches-title" />
      )}
      <CandidateProjectModals actions={projectActions} />
      <CvFileModal
        open={!!cvCandidate}
        onOpenChange={(open) => {
          if (!open) setCvCandidate(null);
        }}
        title={cvCandidate?.name ?? ''}
        pdfUrl={cvCandidate?.cv}
      />
    </>
  );
}
