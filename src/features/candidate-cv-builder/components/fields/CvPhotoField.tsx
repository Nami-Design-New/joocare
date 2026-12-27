'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Loader2, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Controller } from 'react-hook-form';
import type { Area } from 'react-easy-crop';
import ImageCropModal from '@/shared/components/modals/ImageCropModal';
import { useUploadImage } from '@/shared/hooks/useUploadImage';
import { cropImageToFile } from '@/shared/lib/crop-image';
import { resolveStorageUrl } from '@/shared/lib/storage-url';
import { CV_BUILDER_ICONS } from '../../constants';
import type { CvBuilderValues } from '../../types/cv-builder.types';

type PickedPhoto = { src: string; name: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function getUploadedImagePath(value: unknown): string | null {
  if (!isRecord(value) || !isRecord(value.data)) return null;

  if (typeof value.data.image === 'string') return value.data.image;
  if (isRecord(value.data.data) && typeof value.data.data.image === 'string') {
    return value.data.data.image;
  }

  return null;
}

// Round profile-photo picker: crop, upload, or remove. The saved image path is kept in the form.
export default function CvPhotoField() {
  const t = useTranslations('candidatePage.buildCv.personal');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [picked, setPicked] = useState<PickedPhoto | null>(null);
  const { mutateAsync: uploadImage, isPending } = useUploadImage();

  useEffect(() => {
    if (!picked) return;
    return () => URL.revokeObjectURL(picked.src);
  }, [picked]);

  return (
    <Controller<CvBuilderValues, 'personal.photo'>
      name="personal.photo"
      render={({ field }) => {
        const upload = async (photo: PickedPhoto, area: Area) => {
          setUploadError(null);
          try {
            // Crop before closing: closing revokes the picked image's object URL.
            const file = await cropImageToFile(photo.src, area, photo.name);
            setPicked(null);
            const imagePath = getUploadedImagePath(await uploadImage(file));
            if (!imagePath) throw new Error(t('upload-failed'));
            field.onChange(imagePath);
          } catch {
            setPicked(null);
            setUploadError(t('upload-failed'));
          }
        };

        return (
          <div className="flex flex-col items-center gap-2">
            <div className="relative">
              <label
                htmlFor="personal-photo"
                className="relative flex size-24 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-border bg-muted transition-colors hover:border-cv-builder-primary"
              >
                {field.value ? (
                  <Image
                    src={resolveStorageUrl(field.value) ?? field.value}
                    alt={t('photo')}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                ) : (
                  <Image
                    src={CV_BUILDER_ICONS.cameraAdd}
                    alt=""
                    width={32}
                    height={32}
                  />
                )}
                <input
                  id="personal-photo"
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  disabled={isPending}
                  onChange={(event) => {
                    const file = event.currentTarget.files?.[0];
                    // Reset so picking the same file again still opens the cropper.
                    event.currentTarget.value = '';
                    if (!file) return;
                    setUploadError(null);
                    setPicked({
                      src: URL.createObjectURL(file),
                      name: file.name,
                    });
                  }}
                />
                {isPending && (
                  <span className="absolute inset-0 flex items-center justify-center bg-foreground/30">
                    <Loader2 className="size-6 animate-spin text-primary-foreground" />
                  </span>
                )}
              </label>
              {field.value && !isPending ? (
                <button
                  type="button"
                  onClick={() => {
                    setUploadError(null);
                    field.onChange('');
                  }}
                  aria-label={t('remove-photo')}
                  className="absolute -end-1 top-0 flex size-7 items-center justify-center rounded-full border border-border bg-card text-muted-foreground shadow-sm hover:text-destructive"
                >
                  <X aria-hidden className="size-4" />
                </button>
              ) : null}
            </div>
            <p className="flex items-baseline gap-2 px-1">
              <span className="text-base leading-5 font-semibold text-foreground">
                {t('photo')}
              </span>
              <span className="text-sm text-muted-foreground">
                {t('optional')}
              </span>
            </p>
            {uploadError && (
              <p className="text-sm text-destructive">{uploadError}</p>
            )}
            {picked ? (
              <ImageCropModal
                imageSrc={picked.src}
                title={t('crop-title')}
                description={t('crop-description')}
                cropShape="round"
                className="[--primary:var(--cv-builder-primary)]"
                onConfirm={(area) => void upload(picked, area)}
                onClose={() => setPicked(null)}
              />
            ) : null}
          </div>
        );
      }}
    />
  );
}
