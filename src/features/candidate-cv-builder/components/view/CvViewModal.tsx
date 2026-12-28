'use client';

import { CheckCheck, FileDown, PencilLine } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { useRouter } from '@/i18n/navigation';
import { Button } from '@/shared/components/ui/button';
import { CV_BUILDER_ROUTES } from '../../constants';
import { useCvDocument } from '../../hooks/useCvDocument';
import { useCvPageBreaks } from '../../hooks/useCvPageBreaks';
import { useUploadCvBuilderCv } from '../../hooks/useUploadCvBuilderCv';
import type { CvBuilderValues } from '../../types/cv-builder.types';
import { createCvPdf, downloadBlob } from '../../utils/cv-pdf';
import CandidateCvDocument from '../document/CandidateCvDocument';
import CvModalFrame from './CvModalFrame';
import CvPagePagination from './CvPagePagination';

type CvViewModalProps = {
  values: CvBuilderValues;
  onOpenChange: (open: boolean) => void;
  /** Shows "Edit" when given. */
  onEdit?: () => void;
  /** Where "Apply" goes (the jobs list by default). */
  applyHref?: string;
  /** Hides "Apply", e.g. when the CV is previewed while applying to a job. */
  showApply?: boolean;
  /** "Apply" first stores this preview as the CV PDF (wizard last step). */
  uploadOnApply?: boolean;
  /** The stored PDF already matches this CV, so `uploadOnApply` is skipped. */
  isUploaded?: boolean;
  onUploaded?: () => void;
  onApply?: () => Promise<unknown>;
  isApplying?: boolean;
  /** Runs after a successful "Apply" instead of opening `applyHref`. */
  onApplied?: () => void;
};

const actionClassName = 'h-9.5 gap-2 rounded-full px-6 text-sm font-normal';

// Candidate's own CV view, mounted while open (shared CV document + Download,
// and optional Edit / Apply).
// The PDF that is downloaded and stored is generated from this preview. Opening
// it stores nothing: with `uploadOnApply`, "Apply" stores the PDF, then opens
// the jobs list (or runs `onApplied`).
export default function CvViewModal({
  values,
  onOpenChange,
  onEdit,
  applyHref = CV_BUILDER_ROUTES.jobs,
  showApply = true,
  isUploaded = false,
  uploadOnApply = false,
  onUploaded,
  onApply,
  isApplying = false,
  onApplied,
}: CvViewModalProps) {
  const t = useTranslations('candidatePage.buildCv.view');
  const router = useRouter();
  const { cv, isReady } = useCvDocument(values);
  const uploadCv = useUploadCvBuilderCv();
  const [isDownloading, setIsDownloading] = useState(false);
  const documentRef = useRef<HTMLDivElement>(null);
  const [documentElement, setDocumentElement] = useState<HTMLDivElement | null>(
    null,
  );
  const pages = useCvPageBreaks(documentElement);
  const [page, setPage] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  // The CV can get shorter (fewer pages) while a later page is open.
  const currentPage = Math.min(page, pages.pageCount - 1);
  const isPaged = pages.pageCount > 1 && pages.pageHeight > 0;
  const pageOffset = currentPage * pages.pageHeight;

  const changePage = (next: number) => {
    setPage(next);
    scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const fileName = `${cv.name || 'cv'}.pdf`;
  const needsUpload = uploadOnApply && !isUploaded;
  const isApplyPending = uploadCv.isPending || isApplying;

  // The dialog renders its content in a portal after this component mounts.
  const attachDocument = (element: HTMLDivElement | null) => {
    documentRef.current = element;
    // Only set when attached: this callback ref is recreated on each render
    // (detach + attach), and the same element again is a no-op state update.
    if (element) setDocumentElement(element);
  };

  // Stores the PDF first when it is outdated (it needs this preview mounted);
  // a failed upload keeps the preview open, with the error in a toast.
  const apply = async () => {
    if (isApplyPending) return;
    try {
      if (needsUpload) {
        if (!documentRef.current) return;
        await uploadCv.mutateAsync({ element: documentRef.current, fileName });
        onUploaded?.();
      }
      await onApply?.();
    } catch {
      return;
    }
    onOpenChange(false);
    if (onApplied) onApplied();
    else router.push(applyHref);
  };

  const download = async () => {
    if (!documentRef.current) return;
    setIsDownloading(true);
    try {
      downloadBlob(await createCvPdf(documentRef.current), fileName);
    } catch {
      toast.error(t('download-error'));
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <CvModalFrame
      onOpenChange={onOpenChange}
      description={cv.name}
      scrollRef={scrollRef}
    >
      {/* White sheet showing one A4 page at a time. The whole CV stays
              rendered (the PDF is made from it); the window slides to the page.
              Its width is capped so the PDF looks the same on every screen. */}
      <div className="mx-auto w-full max-w-243.5 rounded-2xl bg-cv-builder-sheet p-4 sm:p-6">
        <div
          className="overflow-hidden"
          style={
            isPaged
              ? {
                  height: Math.min(
                    pages.pageHeight,
                    pages.contentHeight - pageOffset,
                  ),
                }
              : undefined
          }
        >
          <div
            style={
              isPaged
                ? { transform: `translateY(-${pageOffset}px)` }
                : undefined
            }
          >
            {/* This element is what the downloaded / stored PDF is made from. */}
            <div ref={attachDocument}>
              <CandidateCvDocument cv={cv} />
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        <Button
          type="button"
          onClick={() => void download()}
          disabled={isDownloading}
          className={`${actionClassName} bg-cv-builder-primary hover:bg-cv-builder-primary/90`}
        >
          <FileDown aria-hidden className="size-4" strokeWidth={1.5} />
          {t('download')}
        </Button>
        {onEdit && (
          <Button
            type="button"
            onClick={onEdit}
            className={`${actionClassName} bg-cv-builder-edit text-xs hover:bg-cv-builder-edit/90`}
          >
            <PencilLine aria-hidden className="size-4" strokeWidth={1.5} />
            {t('edit')}
          </Button>
        )}
        {showApply && (
          <Button
            type="button"
            onClick={() => void apply()}
            // Language names must load before the PDF is made from the preview.
            disabled={isApplyPending || (needsUpload && !isReady)}
            aria-busy={isApplyPending}
            className={`${actionClassName} bg-secondary text-primary-foreground hover:bg-secondary/90`}
          >
            <CheckCheck aria-hidden className="size-4" strokeWidth={1.5} />
            {isApplyPending ? t('applying') : t('apply')}
          </Button>
        )}
      </div>

      {isPaged && (
        <CvPagePagination
          page={currentPage}
          pageCount={pages.pageCount}
          onPageChange={changePage}
        />
      )}
    </CvModalFrame>
  );
}
