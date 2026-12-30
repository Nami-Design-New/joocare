import { Clock3, TriangleAlert } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { cn } from '@/shared/lib/utils';
import {
  ASSESSMENT_TIMER_WARNING_RATIO,
  ASSESSMENT_TIMER_WARNING_SECONDS,
} from '../../constants';
import { useCountdown } from '../../hooks/useCountdown';
import { formatCountdown } from '../../utils/assessment-format';

type AssessmentTimerProps = {
  deadline: number;
  timeLimitMinutes: number;
  onElapsed: () => void;
};

// "70:12:05 remaining" pill; the last minutes switch to a warning (icon + text, not color only).
export default function AssessmentTimer({
  deadline,
  timeLimitMinutes,
  onElapsed,
}: AssessmentTimerProps) {
  const t = useTranslations('candidatePage.assessment.question');
  const remainingSeconds = useCountdown(deadline, onElapsed) ?? 0;
  const isWarning =
    remainingSeconds <=
    Math.min(
      ASSESSMENT_TIMER_WARNING_SECONDS,
      timeLimitMinutes * 60 * ASSESSMENT_TIMER_WARNING_RATIO,
    );
  const Icon = isWarning ? TriangleAlert : Clock3;

  return (
    <div className="flex justify-center rounded-xl border border-border bg-card p-5">
      <p
        role="timer"
        aria-live={isWarning ? 'polite' : 'off'}
        className={cn(
          'flex items-center gap-2 rounded-full px-4 py-2 text-base font-semibold tabular-nums',
          isWarning
            ? 'bg-warning-bg text-warning-strong'
            : 'bg-muted text-assessment-primary',
        )}
      >
        <Icon aria-hidden className="size-4" strokeWidth={2} />
        <span dir="ltr">{formatCountdown(remainingSeconds)}</span>
        {isWarning ? t('time-running-out') : t('remaining')}
      </p>
    </div>
  );
}
