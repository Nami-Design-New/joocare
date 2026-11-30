'use client';

import { useTranslations } from 'next-intl';
import { Button } from '@/shared/components/ui/button';
import type { CvBuilderWizard } from '../../hooks/useCvBuilderWizard';

type CvBuilderFooterProps = {
  wizard: CvBuilderWizard;
};

const buttonClassName = 'h-12.5 w-full font-semibold sm:w-56';

// Wizard actions: Save & Continue Later / Prev / Next or Preview CV.
// Deleting a draft is only offered on the landing page.
export default function CvBuilderFooter({ wizard }: CvBuilderFooterProps) {
  const t = useTranslations('candidatePage.buildCv.wizard');

  return (
    <footer className="flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
      <Button
        type="button"
        size="pill"
        onClick={() => void wizard.saveForLater()}
        disabled={wizard.isSaving}
        className={`${buttonClassName} bg-cv-builder-primary hover:bg-cv-builder-primary/90`}
      >
        {wizard.isStoringPdf ? t('saving') : t('save-later')}
      </Button>

      <div className="flex gap-4 sm:gap-7.5">
        {!wizard.isFirstStep && (
          <Button
            type="button"
            variant="outline"
            size="pill"
            onClick={wizard.prev}
            disabled={wizard.isSaving}
            className={`${buttonClassName} max-sm:flex-1`}
          >
            {t('prev')}
          </Button>
        )}
        <Button
          type="button"
          size="pill"
          onClick={() => void wizard.next()}
          disabled={wizard.isSaving}
          className={`${buttonClassName} bg-secondary hover:bg-secondary/90 max-sm:flex-1`}
        >
          {wizard.isSaving
            ? t('saving')
            : t(wizard.isLastStep ? 'preview-cv' : 'next')}
        </Button>
      </div>
    </footer>
  );
}
