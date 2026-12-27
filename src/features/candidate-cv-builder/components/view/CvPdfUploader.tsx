'use client';

import { useRef } from 'react';
import { useCvDocument } from '../../hooks/useCvDocument';
import { useUploadCvBuilderCv } from '../../hooks/useUploadCvBuilderCv';
import type { CvBuilderValues } from '../../types/cv-builder.types';
import CandidateCvDocument from '../document/CandidateCvDocument';

type CvPdfUploaderProps = {
  values: CvBuilderValues;
  onUploaded: () => void;
  onFailed: () => void;
};

// Stores the CV PDF without opening the preview ("Save & Continue Later"):
// renders the same CV document off-screen, at the preview's width, and uploads
// it as soon as it is attached. Mounted only while the upload runs.
export default function CvPdfUploader({
  values,
  onUploaded,
  onFailed,
}: CvPdfUploaderProps) {
  const { cv, isReady } = useCvDocument(values);
  const uploadCv = useUploadCvBuilderCv();
  const uploadStarted = useRef(false);

  const attachDocument = (element: HTMLDivElement | null) => {
    if (!element || !isReady || uploadStarted.current) return;
    uploadStarted.current = true;
    uploadCv
      .mutateAsync({ element, fileName: `${cv.name || 'cv'}.pdf` })
      .then(onUploaded)
      // The mutation reports the failure in a toast.
      .catch(onFailed);
  };

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed -start-[300vw] top-0 w-244"
    >
      <div ref={attachDocument}>
        <CandidateCvDocument cv={cv} />
      </div>
    </div>
  );
}
