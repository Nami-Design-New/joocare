import { useTranslations } from 'next-intl';
import { REQUIRED_TOTAL_SCORE } from '../../constants/assessment-builder';

type AssessmentBuilderHeaderProps = {
  step: number;
  totalScore: number;
  questionCount: number;
  isEditing?: boolean;
};

export default function AssessmentBuilderHeader({
  step,
  totalScore,
  questionCount,
  isEditing = false,
}: AssessmentBuilderHeaderProps) {
  const t = useTranslations('companyPage.assessments.builder');

  return (
    <header className="mb-6 flex flex-wrap items-start justify-between gap-4 sm:mb-10">
      <div>
        <h1 className="text-2xl font-bold text-secondary md:text-[28px]">
          {t(step === 2 ? 'review-title' : isEditing ? 'edit-title' : 'title')}
        </h1>
        {step !== 1 && (
          <p className="mt-2 text-sm text-muted-foreground">
            {t(step === 2 ? 'review-description' : 'configuration-description')}
          </p>
        )}
      </div>
      {step === 1 && (
        <div className="flex items-center gap-2 text-xs">
          <span className="rounded-full bg-muted px-3 py-2">
            {t('total-score')}{' '}
            <span
              className={
                totalScore === REQUIRED_TOTAL_SCORE
                  ? 'text-primary'
                  : 'text-destructive'
              }
            >
              {totalScore}%
            </span>
          </span>
          <span className="rounded-full bg-muted px-3 py-2">
            {t('questions-count', { count: questionCount })}
          </span>
        </div>
      )}
    </header>
  );
}
