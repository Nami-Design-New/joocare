'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Button } from '@/shared/components/ui/button';
import { CV_BUILDER_ICONS } from '../../constants';
import type { CvBuilderWizard } from '../../hooks/useCvBuilderWizard';

type CvBuilderFooterProps = {
  wizard: CvBuilderWizard;
  /** Only a draft can be left to finish later: shown after the first step. */
  canSaveForLater: boolean;
  /** Set while the CV is a draft: shown on the first step. */
  onDeleteDraft?: () => void;
};

const buttonClassName = 'h-12.5 w-full font-semibold sm:w-56';

// Wizard actions: Delete Draft (first step) or Save & Continue Later / Prev / Next or Preview CV.
export default function CvBuilderFooter({
  wizard,
  canSaveForLater,
  onDeleteDraft,
}: CvBuilderFooterProps) {
  const t = useTranslations('candidatePage.buildCv.wizard');
  const tCv = useTranslations('candidatePage.buildCv');

  return (
    <footer className="flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
      {wizard.isFirstStep
        ? onDeleteDraft && (
            <Button
              type="button"
              variant="outline"
              size="pill"
              onClick={onDeleteDraft}
              disabled={wizard.isSaving}
              className={`${buttonClassName} gap-2 border-cv-builder-danger text-cv-builder-danger hover:bg-cv-builder-danger/5 hover:text-cv-builder-danger`}
            >
              <Image
                src={CV_BUILDER_ICONS.trash}
                alt=""
                width={20}
                height={20}
              />
              {tCv('delete-draft')}
            </Button>
          )
        : canSaveForLater && (
            <Button
              type="button"
              size="pill"
              onClick={() => void wizard.saveForLater()}
              disabled={wizard.isSaving}
              className={`${buttonClassName} bg-cv-builder-primary hover:bg-cv-builder-primary/90`}
            >
              {wizard.isStoringPdf ? t('saving') : t('save-later')}
            </Button>
          )}

      <div className="flex gap-4 sm:ms-auto sm:gap-7.5">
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
