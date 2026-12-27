'use client';

import { useTranslations } from 'next-intl';
import { emptyConference } from '../../utils/cv-builder-defaults';
import CvTextField from '../fields/CvTextField';
import CvStepCard from '../wizard/CvStepCard';
import CvSwitchEntries from '../wizard/CvSwitchEntries';
import { getTodayIsoDate } from '../../utils/today';
import ConferenceLocationFields from './ConferenceLocationFields';

// Step 10: CPD programs and conferences attended (optional).
export default function ConferencesStep() {
  const t = useTranslations('candidatePage.buildCv.conferences');

  return (
    <CvStepCard title={t('title')} description={t('description')}>
      <CvSwitchEntries
        section="conferences"
        title={t('toggle')}
        description={t('toggle-description')}
        addLabel={t('add')}
        removeLabel={t('remove')}
        createItem={emptyConference}
        renderFields={(index) => (
          <>
            <CvTextField
              name={`conferences.items.${index}.name`}
              label={t('name')}
              placeholder={t('name-placeholder')}
            />
            <ConferenceLocationFields index={index} />
            <CvTextField
              name={`conferences.items.${index}.date`}
              type="date"
              max={getTodayIsoDate()}
              label={t('date')}
              className="bg-muted"
            />
          </>
        )}
      />
    </CvStepCard>
  );
}
