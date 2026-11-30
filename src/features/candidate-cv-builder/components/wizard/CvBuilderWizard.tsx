'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { FormProvider } from 'react-hook-form';
import { useRouter } from '@/i18n/navigation';
import SuccessModal from '@/shared/components/modals/SuccessModal';
import { Button } from '@/shared/components/ui/button';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { CV_BUILDER_ROUTES, CV_BUILDER_STEPS } from '../../constants';
import { useGetCvBuilder } from '../../hooks/useGetCvBuilder';
import { useHasBuiltCv } from '../../hooks/useHasBuiltCv';
import { useCvBuilderWizard } from '../../hooks/useCvBuilderWizard';
import type {
  CvBuilderMode,
  CvBuilderRemoteData,
} from '../../types/cv-builder.types';
import CvPdfUploader from '../view/CvPdfUploader';
import CvViewModal from '../view/CvViewModal';
import CvBuilderFooter from './CvBuilderFooter';
import CvBuilderStepper from './CvBuilderStepper';
import CvStepContent from './CvStepContent';

type CvBuilderWizardProps = {
  mode: CvBuilderMode;
};

// "Create CV" wizard: vertical stepper, current step and footer actions.
export default function CvBuilderWizard({ mode }: CvBuilderWizardProps) {
  const t = useTranslations('candidatePage.buildCv');
  const builtCv = useHasBuiltCv();
  // Decided once when the profile loads: the CV is only fetched when one
  // exists, and later profile refreshes (after step one) don't refetch it.
  const [shouldFetchCv, setShouldFetchCv] = useState<boolean | null>(null);
  if (shouldFetchCv === null && !builtCv.isLoading) {
    setShouldFetchCv(builtCv.hasBuiltCv);
  }
  const remoteCv = useGetCvBuilder({ enabled: shouldFetchCv === true });

  if (shouldFetchCv === null || remoteCv.isLoading) {
    return <Skeleton className="h-160 w-full rounded-2xl" />;
  }

  if (shouldFetchCv && remoteCv.isError) {
    return (
      <section className="flex min-h-80 flex-col items-center justify-center gap-4 rounded-2xl bg-card p-6 text-center shadow-card">
        <p className="text-sm text-destructive">{t('load-error')}</p>
        <Button type="button" onClick={() => void remoteCv.refetch()}>
          {t('retry')}
        </Button>
      </section>
    );
  }

  const cvData = shouldFetchCv ? (remoteCv.data ?? null) : null;
  const resolvedMode =
    mode === 'new' && cvData?.values
      ? cvData.state === 'exists'
        ? 'edit'
        : 'draft'
      : mode;

  // No `key` on purpose: saving a step refetches the CV and can change the
  // resolved mode (new → draft → edit); remounting would drop the open preview.
  return <CvBuilderWizardForm mode={resolvedMode} remoteCv={cvData} />;
}

type CvBuilderWizardFormProps = {
  mode: CvBuilderMode;
  remoteCv: CvBuilderRemoteData | null;
};

function CvBuilderWizardForm({ mode, remoteCv }: CvBuilderWizardFormProps) {
  const t = useTranslations('candidatePage.buildCv');
  const router = useRouter();
  // The wizard is set up once from the first loaded mode and data.
  const [initialMode] = useState(mode);
  const wizard = useCvBuilderWizard(initialMode, remoteCv);
  const step = CV_BUILDER_STEPS[wizard.stepIndex];

  return (
    <FormProvider {...wizard.form}>
      <section className="grid grid-cols-1 gap-6 rounded-2xl bg-card p-2 shadow-card md:p-4 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10">
        <CvBuilderStepper wizard={wizard} />

        <form
          noValidate
          aria-label={t(`steps.${step.label}`)}
          onSubmit={(event) => {
            event.preventDefault();
            void wizard.next();
          }}
          className="flex min-w-0 flex-col gap-8 sm:gap-15"
        >
          <CvStepContent step={step.key} />
          <CvBuilderFooter wizard={wizard} />
        </form>
      </section>

      <SuccessModal
        open={wizard.modal === 'saved'}
        onOpenChange={(open) => {
          if (open) return;
          wizard.closeModal();
          router.push(`${CV_BUILDER_ROUTES.root}?state=draft`);
        }}
        title={t('saved-modal.title')}
        description={t('saved-modal.description')}
      />
      {wizard.modal === 'storing-pdf' && (
        <CvPdfUploader
          values={wizard.form.getValues()}
          onUploaded={() => {
            wizard.markCvUploaded();
            wizard.setModal('saved');
          }}
          onFailed={wizard.closeModal}
        />
      )}
      {wizard.modal === 'preview' && (
        <CvViewModal
          values={wizard.form.getValues()}
          isUploaded={wizard.isCvUploaded}
          uploadOnOpen
          onUploaded={wizard.markCvUploaded}
          onOpenChange={(open) => !open && wizard.closeModal()}
          onEdit={() => {
            wizard.closeModal();
            wizard.goToStep(0);
          }}
        />
      )}
    </FormProvider>
  );
}
