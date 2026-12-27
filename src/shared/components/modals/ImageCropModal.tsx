'use client';

import { useState } from 'react';
import Cropper, { type Area } from 'react-easy-crop';
import { useTranslations } from 'next-intl';
import ModalHeading from '@/shared/components/modals/ModalHeading';
import { Button } from '@/shared/components/ui/button';
import { Dialog, DialogContent } from '@/shared/components/ui/dialog';
import { cn } from '@/shared/lib/utils';

const MIN_ZOOM = 1;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.1;

type ImageCropModalProps = {
  imageSrc: string;
  title: string;
  description: string;
  aspect?: number;
  cropShape?: 'rect' | 'round';
  /** Keeps the modal open and locked while the cropped image is saved. */
  isPending?: boolean;
  className?: string;
  onConfirm: (area: Area) => void;
  onClose: () => void;
  /** The browser can't read the picked file as an image. */
  onImageError?: () => void;
};

// Crop and position a picked image; mounted while open so each pick starts centered.
export default function ImageCropModal({
  imageSrc,
  title,
  description,
  aspect = 1,
  cropShape = 'rect',
  isPending = false,
  className,
  onConfirm,
  onClose,
  onImageError,
}: ImageCropModalProps) {
  const t = useTranslations('common');
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(MIN_ZOOM);
  const [area, setArea] = useState<Area | null>(null);

  return (
    <Dialog open onOpenChange={(open) => !open && !isPending && onClose()}>
      <DialogContent
        showCloseButton={!isPending}
        className={cn('max-w-125', className)}
      >
        <div className="flex flex-col gap-5">
          <ModalHeading
            title={title}
            description={description}
            titleClassName="text-foreground font-bold"
          />
          <div
            className={cn(
              'relative h-72 overflow-hidden rounded-2xl bg-muted sm:h-80',
              isPending && 'pointer-events-none opacity-60',
            )}
          >
            <Cropper
              image={imageSrc}
              crop={crop}
              zoom={zoom}
              minZoom={MIN_ZOOM}
              maxZoom={MAX_ZOOM}
              aspect={aspect}
              cropShape={cropShape}
              showGrid={false}
              mediaProps={{ onError: onImageError }}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={(_, pixels) => setArea(pixels)}
            />
          </div>
          <label className="flex items-center gap-3 text-sm font-medium text-foreground">
            {t('zoom')}
            <input
              type="range"
              min={MIN_ZOOM}
              max={MAX_ZOOM}
              step={ZOOM_STEP}
              value={zoom}
              disabled={isPending}
              onChange={(event) => setZoom(Number(event.target.value))}
              className="grow cursor-pointer accent-primary"
            />
          </label>
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-center">
            <Button
              type="button"
              variant="outline"
              size="pill"
              className="h-12.5 sm:w-40"
              disabled={isPending}
              onClick={onClose}
            >
              {t('cancel')}
            </Button>
            <Button
              type="button"
              size="pill"
              className="h-12.5 font-semibold hover:bg-primary/90 sm:w-40"
              disabled={!area || isPending}
              onClick={() => area && onConfirm(area)}
            >
              {t(isPending ? 'saving' : 'save')}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
