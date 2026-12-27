'use client';

import Image from 'next/image';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';

type ImagePreviewModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  src: string;
  title: string;
};

// Shows an uploaded image at full size, scaled down only to fit the screen.
// `pr-6`: the dialog close button sits at the physical right in both directions.
export default function ImagePreviewModal({
  open,
  onOpenChange,
  src,
  title,
}: ImagePreviewModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[min(64rem,calc(100%-2rem))] rounded-2xl p-4 sm:p-6">
        <DialogHeader className="pr-6 text-start">
          <DialogTitle className="text-lg font-semibold wrap-break-word text-foreground">
            {title}
          </DialogTitle>
        </DialogHeader>
        <Image
          src={src}
          alt={title}
          width={1600}
          height={1200}
          className="mx-auto h-auto max-h-[75vh] w-auto max-w-full rounded-lg object-contain"
        />
      </DialogContent>
    </Dialog>
  );
}
