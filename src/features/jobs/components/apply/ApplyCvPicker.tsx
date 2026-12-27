'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import ChoiceOptionCard from '@/shared/components/questions/ChoiceOptionCard';
import { StoredFilepondUpload } from '@/shared/components/StoredFilepondUpload';
import { getFileNameFromUrl } from '@/shared/lib/file-name';
import { storeUploadedFile } from '@/shared/services/store-uploaded-file-service';
import { resolveStorageUrl } from '@/shared/lib/storage-url';
import { cn } from '@/shared/lib/utils';
import CvBuilderPreviewModal from '@/features/candidate-cv-builder/components/view/CvBuilderPreviewModal';
import CvFilePreviewModal from '@/features/candidate-cv-builder/components/view/CvFilePreviewModal';
import { APPLY_CV_ACCEPTED_TYPES } from '../../constants';
import type { ApplyCvState } from '../../hooks/useApplyCv';
import type { ApplyCvSource } from '../../types/job-apply.types';
import ProfileCvLabel from './ProfileCvLabel';

type ApplyCvPickerProps = {
  cv: ApplyCvState;
  /** `cards`: two radio cards (apply with questions); `divider`: profile CV, "OR", upload. */
  layout: 'cards' | 'divider';
};

const SOURCE_NAME = 'apply-cv-source';

type SavedCv = {
  source: Exclude<ApplyCvSource, 'upload'>;
  path: string | null;
  originalFileName: string | null;
  description: string;
};

// The CV builder CV is shown as the designed CV; other CVs as their file.
type CvPreview =
  | { source: 'builder' }
  | { source: 'file'; fileName: string; url: string };

// Profile CV, CV builder CV, or a file uploaded for this application only
// (shared by both apply modals).
export default function ApplyCvPicker({ cv, layout }: ApplyCvPickerProps) {
  const t = useTranslations('jobDetailsPage');
  const locale = useLocale();
  const [preview, setPreview] = useState<CvPreview | null>(null);
  const savedCvCandidates: SavedCv[] = [
    {
      source: 'profile',
      path: cv.profileCv,
      originalFileName: cv.profileCvFileName,
      description: t('apply.cv.profile-cv'),
    },
    {
      source: 'builder',
      path: cv.builderCv,
      originalFileName: cv.builderCvFileName,
      description: t('apply.cv.builder-cv'),
    },
  ];
  const savedCvs = savedCvCandidates.filter((item) => Boolean(item.path));
  const hasSavedCv = savedCvs.length > 0;

  if (cv.isLoadingProfile) {
    return (
      <p className="rounded-xl border border-border px-5 py-6 text-sm text-muted-foreground">
        {t('loading-cv')}
      </p>
    );
  }

  const savedOptions = savedCvs.map((savedCv) => {
    const { source, path, originalFileName, description } = savedCv;
    const url = resolveStorageUrl(path);
    // CVs uploaded before the API stored the original name only have the URL one.
    const fileName =
      originalFileName || getFileNameFromUrl(path) || description;
    return (
      <ChoiceOptionCard
        key={source}
        type="radio"
        name={SOURCE_NAME}
        value={source}
        checked={cv.source === source}
        onChange={() => cv.selectSource(source)}
        className="p-5"
        label={
          <ProfileCvLabel
            fileName={fileName}
            description={description}
            canPreview={Boolean(url)}
            onPreview={() =>
              setPreview(
                source === 'builder'
                  ? { source: 'builder' }
                  : url
                    ? { source: 'file', fileName, url }
                    : null,
              )
            }
          />
        }
      />
    );
  });

  const uploadField = (
    <StoredFilepondUpload
      label={
        layout === 'divider'
          ? t(hasSavedCv ? 'upload-new-cv' : 'upload-cv')
          : undefined
      }
      files={cv.files}
      onChange={cv.setFiles}
      maxFiles={1}
      acceptedFileTypes={APPLY_CV_ACCEPTED_TYPES}
      existingFileUrl={null}
      processFile={(file) => storeUploadedFile({ file, locale })}
      onStoredPathChange={cv.handleUploaded}
      onUploadingChange={cv.setIsUploading}
      onUploadError={cv.setError}
      error={cv.error ?? cv.profileError ?? undefined}
      className={cn(
        '[&_.filepond--drop-label]:bg-muted [&_.filepond--panel-root]:border [&_.filepond--panel-root]:border-border [&_.filepond--panel-root]:bg-muted [&_.filepond--root]:mb-0',
        (layout === 'cards' || cv.hasUploadedCv) &&
          hasSavedCv &&
          cv.source !== 'upload' &&
          'opacity-60',
      )}
    />
  );

  // Divider layout: clicking or focusing an uploaded file selects it again
  // after the candidate picked a saved CV.
  const canReselectUpload = cv.hasUploadedCv && cv.source !== 'upload';
  const reselectUpload = () => {
    if (canReselectUpload) cv.selectSource('upload');
  };

  return (
    <>
      {layout === 'cards' ? (
        <div
          role="radiogroup"
          aria-label={t('apply.cv.title')}
          className="flex flex-col gap-8"
        >
          {savedOptions}
          <div className="flex flex-col gap-3">
            {hasSavedCv ? (
              <ChoiceOptionCard
                type="radio"
                name={SOURCE_NAME}
                value="upload"
                checked={cv.source === 'upload'}
                onChange={() => cv.selectSource('upload')}
                className="p-5"
                label={
                  <span className="flex flex-col gap-1">
                    <span className="font-semibold">
                      {t('apply.cv.upload-title')}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      {t('apply.cv.upload-description')}
                    </span>
                  </span>
                }
              />
            ) : null}
            {uploadField}
          </div>
        </div>
      ) : (
        <div
          role="radiogroup"
          aria-label={t('apply.cv.title')}
          className="flex flex-col gap-4 sm:gap-5"
        >
          {savedOptions}
          {hasSavedCv ? (
            <div className="flex items-center gap-4">
              <span className="h-px flex-1 bg-border" />
              <span className="text-sm font-medium text-foreground">
                {t('or')}
              </span>
              <span className="h-px flex-1 bg-border" />
            </div>
          ) : null}
          <div
            onClickCapture={reselectUpload}
            onFocusCapture={reselectUpload}
            className={cn(
              hasSavedCv && 'rounded-xl border p-5 transition-colors',
              hasSavedCv &&
                (cv.hasUploadedCv && cv.source === 'upload'
                  ? 'border-assessment-primary bg-assessment-primary/4'
                  : 'border-border bg-card hover:bg-muted/60'),
              canReselectUpload && 'cursor-pointer',
            )}
          >
            {uploadField}
          </div>
        </div>
      )}

      {preview ? (
        preview.source === 'builder' ? (
          <CvBuilderPreviewModal
            onOpenChange={(open) => !open && setPreview(null)}
          />
        ) : (
          <CvFilePreviewModal
            fileName={preview.fileName}
            url={preview.url}
            onOpenChange={(open) => !open && setPreview(null)}
          />
        )
      ) : null}
    </>
  );
}
