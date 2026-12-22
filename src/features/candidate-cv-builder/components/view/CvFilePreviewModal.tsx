'use client';

import { FileDown } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useTranslations } from 'next-intl';
import { Button } from '@/shared/components/ui/button';
import CvModalFrame from './CvModalFrame';

const PdfViewer = dynamic(() => import('@/shared/components/PdfViewer'), {
  ssr: false,
});

type CvFilePreviewModalProps = {
  /** Shown to screen readers and used as the download name. */
  fileName: string;
  url: string;
  onOpenChange: (open: boolean) => void;
};

// An uploaded CV file (PDF / Word) in the same "View Cv" frame as the CV
// builder preview, mounted while open.
export default function CvFilePreviewModal({
  fileName,
  url,
  onOpenChange,
}: CvFilePreviewModalProps) {
  const t = useTranslations('candidatePage.buildCv.view');

  return (
    <CvModalFrame onOpenChange={onOpenChange} description={fileName}>
      <div className="rounded-2xl bg-cv-builder-sheet p-4 sm:p-6">
        {/* Taller than the default viewer, close to the CV builder preview. */}
        <PdfViewer url={url} fileName={fileName} className="mt-0 h-[65dvh]" />
      </div>
      <div className="flex justify-center">
        <Button
          asChild
          className="h-9.5 gap-2 rounded-full bg-cv-builder-primary px-6 text-sm font-normal hover:bg-cv-builder-primary/90"
        >
          <a href={url} target="_blank" rel="noreferrer" download={fileName}>
            <FileDown aria-hidden className="size-4" strokeWidth={1.5} />
            {t('download')}
          </a>
        </Button>
      </div>
    </CvModalFrame>
  );
}
