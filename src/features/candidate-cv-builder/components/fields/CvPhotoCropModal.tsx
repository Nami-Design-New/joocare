'use client';

import { useState } from 'react';
import Cropper, { type Area } from 'react-easy-crop';
import { useTranslations } from 'next-intl';
import ModalHeading from '@/shared/components/modals/ModalHeading';
import { Button } from '@/shared/components/ui/button';
import { Dialog, DialogContent } from '@/shared/components/ui/dialog';

const MIN_ZOOM = 1;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.1;

type CvPhotoCropModalProps = {
  imageSrc: string;
  onConfirm: (area: Area) => void;
  onClose: () => void;
};

// Round crop of the picked photo; mounted while open so each pick starts centered.
export default function CvPhotoCropModal({
  imageSrc,
  onConfirm,
  onClose,
}: CvPhotoCropModalProps) {
  const t = useTranslations('candidatePage.buildCv.personal');
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(MIN_ZOOM);
  const [area, setArea] = useState<Area | null>(null);

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-125">
        <div className="flex flex-col gap-5">
          <ModalHeading
            title={t('crop-title')}
            description={t('crop-description')}
            titleClassName="text-foreground font-bold"
          />
          <div className="relative h-72 overflow-hidden rounded-2xl bg-muted sm:h-80">
            <Cropper
              image={imageSrc}
              crop={crop}
              zoom={zoom}
              minZoom={MIN_ZOOM}
              maxZoom={MAX_ZOOM}
              aspect={1}
              cropShape="round"
              showGrid={false}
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
              onChange={(event) => setZoom(Number(event.target.value))}
              className="grow cursor-pointer accent-cv-builder-primary"
            />
          </label>
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-center">
            <Button
              type="button"
              variant="outline"
              size="pill"
              className="h-12.5 sm:w-40"
              onClick={onClose}
            >
              {t('crop-cancel')}
            </Button>
            <Button
              type="button"
              size="pill"
              className="h-12.5 bg-cv-builder-primary font-semibold hover:bg-cv-builder-primary/90 sm:w-40"
              disabled={!area}
              onClick={() => area && onConfirm(area)}
            >
              {t('crop-save')}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
