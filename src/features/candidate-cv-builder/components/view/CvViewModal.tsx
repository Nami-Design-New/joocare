'use client';

import { CheckCheck, FileDown, PencilLine, X } from 'lucide-react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { useRouter } from '@/i18n/navigation';
import { Button } from '@/shared/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { CV_BUILDER_ICONS, CV_BUILDER_ROUTES } from '../../constants';
import { useCvDocument } from '../../hooks/useCvDocument';
import { useCvPageBreaks } from '../../hooks/useCvPageBreaks';
import { useUploadCvBuilderCv } from '../../hooks/useUploadCvBuilderCv';
import type { CvBuilderValues } from '../../types/cv-builder.types';
import { createCvPdf, downloadBlob } from '../../utils/cv-pdf';
import CandidateCvDocument from '../document/CandidateCvDocument';
import CvPagePagination from './CvPagePagination';

type CvViewModalProps = {
  values: CvBuilderValues;
  onOpenChange: (open: boolean) => void;
  onEdit: () => void;
  /** Where "Apply" goes (the jobs list by default). */
  applyHref?: string;
  /** Store this preview as the CV PDF as soon as it opens (wizard last step). */
  uploadOnOpen?: boolean;
  /** The stored PDF already matches this CV, so `uploadOnOpen` is skipped. */
  isUploaded?: boolean;
  onUploaded?: () => void;
};

const actionClassName = 'h-9.5 gap-2 rounded-full px-6 text-sm font-normal';

// Candidate's own CV view, mounted while open (shared CV document + Download / Edit / Apply).
// The PDF that is downloaded and stored is generated from this preview. The CV
// PDF is only stored when the CV is saved; "Apply" just opens the jobs list.
export default function CvViewModal({
  values,
  onOpenChange,
  onEdit,
  applyHref = CV_BUILDER_ROUTES.jobs,
  isUploaded = false,
  uploadOnOpen = false,
  onUploaded,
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
  const uploadStarted = useRef(false);
  const fileName = `${cv.name || 'cv'}.pdf`;

  // The dialog renders its content in a portal after this component mounts, so
  // the automatic upload starts when the CV element is attached (once per opening).
  const attachDocument = (element: HTMLDivElement | null) => {
    documentRef.current = element;
    // Only set when attached: this callback ref is recreated on each render
    // (detach + attach), and the same element again is a no-op state update.
    if (element) setDocumentElement(element);
    if (
      !element ||
      !isReady ||
      !uploadOnOpen ||
      isUploaded ||
      uploadStarted.current
    ) {
      return;
    }
    uploadStarted.current = true;
    uploadCv
      .mutateAsync({ element, fileName })
      .then(() => onUploaded?.())
      .catch(() => {
        // The mutation reports the failure in a toast.
      });
  };

  // Disabled while the PDF upload runs (it needs this preview mounted).
  const apply = () => {
    onOpenChange(false);
    router.push(applyHref);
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
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="flex max-h-[92dvh] w-[calc(100%-2rem)] max-w-5xl flex-col gap-0 overflow-hidden rounded-3xl bg-card p-0 sm:max-w-256"
      >
        <div
          ref={scrollRef}
          className="no-scrollbar flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto bg-body-bg px-4 py-5 sm:px-6 sm:py-8"
        >
          <DialogHeader className="flex-row items-center justify-between gap-4 text-start">
            <DialogTitle className="text-2xl font-semibold text-foreground sm:text-[28px] sm:leading-9">
              {t('title')}
            </DialogTitle>
            <DialogDescription className="sr-only">{cv.name}</DialogDescription>
            <div className="flex items-center gap-4">
              <Image
                src={CV_BUILDER_ICONS.watermark}
                alt=""
                width={46}
                height={48}
                className="pointer-events-none"
              />
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                aria-label={t('close')}
                className="rounded-full text-foreground transition-colors hover:text-primary"
              >
                <X aria-hidden className="size-7" strokeWidth={1.5} />
              </button>
            </div>
          </DialogHeader>

          {/* White sheet showing one A4 page at a time. The whole CV stays
              rendered (the PDF is made from it); the window slides to the page. */}
          <div className="rounded-2xl bg-card p-4 sm:p-6">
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
            <Button
              type="button"
              onClick={onEdit}
              className={`${actionClassName} bg-cv-builder-edit text-xs hover:bg-cv-builder-edit/90`}
            >
              <PencilLine aria-hidden className="size-4" strokeWidth={1.5} />
              {t('edit')}
            </Button>
            <Button
              type="button"
              onClick={apply}
              disabled={uploadCv.isPending}
              className={`${actionClassName} bg-secondary text-primary-foreground hover:bg-secondary/90`}
            >
              <CheckCheck aria-hidden className="size-4" strokeWidth={1.5} />
              {uploadCv.isPending ? t('applying') : t('apply')}
            </Button>
          </div>

          {isPaged && (
            <CvPagePagination
              page={currentPage}
              pageCount={pages.pageCount}
              onPageChange={changePage}
            />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
