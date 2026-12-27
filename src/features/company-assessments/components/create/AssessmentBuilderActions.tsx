import { ArrowLeft, ArrowRight, LoaderCircle } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/shared/components/ui/button';
import {
  MIN_ASSESSMENT_QUESTIONS,
  REQUIRED_TOTAL_SCORE,
} from '../../constants/assessment-builder';

type AssessmentBuilderActionsProps = {
  step: number;
  canReview: boolean;
  pending: boolean;
  success: boolean;
  questionCount: number;
  totalScore: number;
  isEditing?: boolean;
  onPrevious: () => void;
  onNext: () => void;
  onSubmit: () => void;
};

export default function AssessmentBuilderActions({
  step,
  canReview,
  pending,
  success,
  questionCount,
  totalScore,
  isEditing = false,
  onPrevious,
  onNext,
  onSubmit,
}: AssessmentBuilderActionsProps) {
  const t = useTranslations('companyPage.assessments.builder');

  return (
    <>
      <footer
        className={
          step === 0
            ? 'mt-10 flex justify-center'
            : 'mt-10 flex flex-wrap items-center justify-between gap-4'
        }
      >
        {step > 0 && (
          <Button
            type="button"
            variant="outline"
            size="pill"
            className="gap-3 px-6 md:min-w-56"
            disabled={pending}
            onClick={onPrevious}
          >
            <ArrowLeft className="size-4 rtl:rotate-180" />
            {t(step === 1 ? 'back-configuration' : 'previous')}
          </Button>
        )}
        {step === 0 ? (
          <Button
            type="submit"
            size="pill"
            className="min-w-56 gap-3"
            disabled={pending}
          >
            {pending && <LoaderCircle className="size-4 animate-spin" />}
            {t('next')}
          </Button>
        ) : (
          <Button
            type="button"
            size="pill"
            className="gap-3 px-6 disabled:bg-disabled disabled:opacity-100 md:min-w-56"
            disabled={!canReview || pending || success}
            onClick={step === 2 ? onSubmit : onNext}
          >
            {pending && <LoaderCircle className="size-4 animate-spin" />}
            {t(step === 1 ? 'review' : isEditing ? 'save-changes' : 'next')}
            <ArrowRight className="size-4 rtl:rotate-180" />
          </Button>
        )}
      </footer>
      {step === 1 && questionCount > 0 && !canReview && (
        <p className="mt-3 text-end text-sm text-muted-foreground">
          {questionCount < MIN_ASSESSMENT_QUESTIONS
            ? t('minimum-questions', { count: MIN_ASSESSMENT_QUESTIONS })
            : t('total-score-required', {
                required: REQUIRED_TOTAL_SCORE,
                current: totalScore,
              })}
        </p>
      )}
    </>
  );
}
