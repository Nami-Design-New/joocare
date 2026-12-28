'use client';

import type { ReactNode, Ref } from 'react';
import { X } from 'lucide-react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { CV_BUILDER_ICONS } from '../../constants';

type CvModalFrameProps = {
  onOpenChange: (open: boolean) => void;
  /** Screen-reader description, e.g. the candidate's or the file's name. */
  description: string;
  /** The scrolling area, so callers can scroll it back to the top. */
  scrollRef?: Ref<HTMLDivElement>;
  children: ReactNode;
};

// "View Cv" dialog frame (size, header with the Joocare mark, close button),
// shared by the CV builder preview and the CV file preview.
export default function CvModalFrame({
  onOpenChange,
  description,
  scrollRef,
  children,
}: CvModalFrameProps) {
  const t = useTranslations('candidatePage.buildCv.view');

  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="flex h-[92dvh] max-h-[92dvh] w-[calc(100%-2rem)] max-w-6xl flex-col gap-0 overflow-hidden rounded-3xl bg-card p-0 sm:w-[calc(100%-2rem)] sm:max-w-6xl"
      >
        <div
          ref={scrollRef}
          className="no-scrollbar flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto bg-body-bg px-4 py-5 sm:px-6 sm:py-8"
        >
          <DialogHeader className="flex-row items-center justify-between gap-4 text-start">
            <DialogTitle className="text-2xl font-semibold text-foreground sm:text-[28px] sm:leading-9">
              {t('title')}
            </DialogTitle>
            <DialogDescription className="sr-only">
              {description}
            </DialogDescription>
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
          {children}
        </div>
      </DialogContent>
    </Dialog>
  );
}
