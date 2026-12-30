import { useLocale, useTranslations } from 'next-intl';
import { ASSESSMENT_LINK_VALIDITY_HOURS } from '../../constants';
import type { AssessmentDetails } from '../../types/assessment-api.types';
import { formatApiDateTime } from '../../utils/assessment-format';
import AssessmentFactCard from '../AssessmentFactCard';
import AssessmentStatusCard from './AssessmentStatusCard';
import AssessmentStatusIcon from './AssessmentStatusIcon';
import AssessmentStatusLinks from './AssessmentStatusLinks';

type AssessmentExpiredProps = {
  assessment: AssessmentDetails;
};

// The 72-hour link window is over.
export default function AssessmentExpired({
  assessment,
}: AssessmentExpiredProps) {
  const locale = useLocale();
  const t = useTranslations('candidatePage.assessment.status.expired');

  return (
    <AssessmentStatusCard
      visual={<AssessmentStatusIcon tone="warning" />}
      title={t('title')}
      description={t.rich('description', {
        hours: ASSESSMENT_LINK_VALIDITY_HOURS,
        title: () => <bdi>{assessment.assessment.name}</bdi>,
      })}
      facts={
        <>
          {assessment.email_sent_at ? (
            <AssessmentFactCard
              label={t('sent-on')}
              value={formatApiDateTime(assessment.email_sent_at, locale)}
            />
          ) : null}
          {assessment.expires_at ? (
            <AssessmentFactCard
              label={t('expired-on')}
              value={formatApiDateTime(assessment.expires_at, locale)}
            />
          ) : null}
        </>
      }
      actions={<AssessmentStatusLinks />}
    />
  );
}
