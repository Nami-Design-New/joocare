'use client';

import Image from 'next/image';
import { useState } from 'react';
import { useTranslations } from 'next-intl';
import ImagePreviewModal from '@/shared/components/modals/ImagePreviewModal';
import { cn } from '@/shared/lib/utils';

const PLACEHOLDER_IMAGE = '/assets/credentials.svg';

type CredentialImageProps = {
  src?: string | null;
  /** The credential's name: the image's alt text and the preview title. */
  title: string;
  width: number;
  height: number;
  className?: string;
};

// A credential's uploaded image; clicking it opens the full-size preview.
// Without an upload it shows the placeholder, which has nothing to preview.
export default function CredentialImage({
  src,
  title,
  width,
  height,
  className,
}: CredentialImageProps) {
  const t = useTranslations('common.image-preview');
  const [open, setOpen] = useState(false);

  if (!src) {
    return (
      <Image
        className={className}
        width={width}
        height={height}
        src={PLACEHOLDER_IMAGE}
        alt={title}
      />
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={t('open', { name: title })}
        className="block size-full rounded-lg focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        <Image
          className={cn(className, 'transition-opacity hover:opacity-90')}
          width={width}
          height={height}
          src={src}
          alt={title}
        />
      </button>
      <ImagePreviewModal
        open={open}
        onOpenChange={setOpen}
        src={src}
        title={title}
      />
    </>
  );
}
