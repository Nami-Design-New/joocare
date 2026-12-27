'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { useForm } from 'react-hook-form';
import type { Area } from 'react-easy-crop';
import { Camera } from 'lucide-react';
import { toast } from 'sonner';
import ImageCropModal from '@/shared/components/modals/ImageCropModal';
import { cropImageToFile, type CropOutputType } from '@/shared/lib/crop-image';
import { cn } from '@/shared/lib/utils';
import { useSession } from 'next-auth/react';
import { TCompanyProfileViewModel } from '../types';
import { useUpdateCompanyImagesFlow } from '../hooks/useUpdateCompanyImagesFlow';
import { useLocale, useTranslations } from 'next-intl';

type FormValues = {
  uploadCoverImage?: File | string;
  uploadLogoImage?: File | string;
};

type ImageField = 'cover' | 'logo';

type PickedImage = { src: string; name: string; field: ImageField };

// The cover is cropped wide like the header; the logo square and shown round.
// The logo is saved as PNG to keep a transparent background.
const CROP_SETTINGS: Record<
  ImageField,
  {
    aspect: number;
    cropShape: 'rect' | 'round';
    outputType: CropOutputType;
    formField: keyof FormValues;
  }
> = {
  cover: {
    aspect: 3,
    cropShape: 'rect',
    outputType: 'image/jpeg',
    formField: 'uploadCoverImage',
  },
  logo: {
    aspect: 1,
    cropShape: 'round',
    outputType: 'image/png',
    formField: 'uploadLogoImage',
  },
};

const ProfileHeader = ({
  companyProfileData,
  isPending,
}: {
  companyProfileData: TCompanyProfileViewModel;
  isPending: boolean;
}) => {
  const t = useTranslations();
  const locale = useLocale();

  const { data: session } = useSession();
  const token = session?.accessToken || '';

  const { handleChangeImage, loadingField } = useUpdateCompanyImagesFlow({
    token,
  });

  const { watch, setValue } = useForm<FormValues>();
  // The picked image waiting in the crop dialog.
  const [picked, setPicked] = useState<PickedImage | null>(null);

  useEffect(() => {
    if (!picked) return;
    return () => URL.revokeObjectURL(picked.src);
  }, [picked]);

  const uploadCoverImage = watch('uploadCoverImage');
  const uploadLogoImage = watch('uploadLogoImage');

  const coverPreview =
    uploadCoverImage && uploadCoverImage instanceof File
      ? URL.createObjectURL(uploadCoverImage)
      : companyProfileData?.cover;

  const logoPreview =
    uploadLogoImage && uploadLogoImage instanceof File
      ? URL.createObjectURL(uploadLogoImage)
      : companyProfileData?.image;

  const coverRef = useRef<HTMLInputElement>(null);
  const logoRef = useRef<HTMLInputElement>(null);

  const pickImage = (
    event: ChangeEvent<HTMLInputElement>,
    field: ImageField,
  ) => {
    const file = event.currentTarget.files?.[0];
    // Reset so picking the same file again still opens the cropper.
    event.currentTarget.value = '';
    if (!file) return;
    setPicked({ src: URL.createObjectURL(file), name: file.name, field });
  };

  const saveCroppedImage = async (image: PickedImage, area: Area) => {
    const { outputType, formField } = CROP_SETTINGS[image.field];
    let file: File;
    try {
      // Crop before closing: closing revokes the picked image's object URL.
      file = await cropImageToFile(image.src, area, image.name, outputType);
    } catch {
      toast.error(t('common.image-crop.failed'));
      setPicked(null);
      return;
    }
    setPicked(null);
    setValue(formField, file);

    const success = await handleChangeImage(file, image.field);
    if (!success) setValue(formField, undefined);
  };

  return (
    <div className="mb-14 h-48 w-full sm:mb-20 sm:h-93.75">
      <div className="relative">
        {/* COVER */}
        <div className="relative h-48 w-full overflow-hidden rounded-3xl border sm:h-93.75 sm:rounded-[40px]">
          {isPending ? (
            <div className="flex h-full w-full items-center justify-center">
              {t('common.loading')}
            </div>
          ) : (
            <Image
              src={coverPreview || '/image.png'}
              alt={t('companyPage.profile.cover-alt')}
              fill
              className="object-cover"
            />
          )}
          {loadingField === 'cover' && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/40 text-white">
              {t('common.uploading')}
            </div>
          )}

          <input
            ref={coverRef}
            type="file"
            hidden
            accept="image/*"
            onChange={(event) => pickImage(event, 'cover')}
          />

          <button
            onClick={() => coverRef.current?.click()}
            className="absolute top-4 right-4 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-black/60"
          >
            <Camera className="h-5 w-5 text-white" />
          </button>
        </div>

        {/* LOGO */}
        <div
          className={cn(
            `absolute -bottom-8 sm:-bottom-12 ${locale === 'ar' ? 'right-4 sm:right-8' : 'left-4 sm:left-8'}`,
            'size-24 rounded-full border bg-white sm:size-37.5',
            'flex cursor-pointer items-center justify-center',
            'ring-4 ring-white',
          )}
        >
          {isPending ? (
            <div className="flex h-full w-full items-center justify-center">
              {t('common.uploading')}
            </div>
          ) : (
            <Image
              src={logoPreview || '/image.png'}
              alt={t('companyPage.profile.logo-alt')}
              fill
              className="rounded-full object-cover"
            />
          )}

          {loadingField === 'logo' && (
            <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40 text-xs text-white">
              {t('common.uploading')}
            </div>
          )}

          <input
            ref={logoRef}
            type="file"
            hidden
            accept="image/*"
            onChange={(event) => pickImage(event, 'logo')}
          />

          <button
            onClick={() => logoRef.current?.click()}
            className="absolute right-3 bottom-0 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-secondary transition"
          >
            <Camera className="h-3 w-3 text-white" />
          </button>
        </div>
      </div>

      {picked ? (
        <ImageCropModal
          imageSrc={picked.src}
          title={t(`companyPage.profile.crop.${picked.field}-title`)}
          description={t(
            `companyPage.profile.crop.${picked.field}-description`,
          )}
          aspect={CROP_SETTINGS[picked.field].aspect}
          cropShape={CROP_SETTINGS[picked.field].cropShape}
          onConfirm={(area) => void saveCroppedImage(picked, area)}
          onClose={() => setPicked(null)}
        />
      ) : null}
    </div>
  );
};

export default ProfileHeader;
