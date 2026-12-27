'use client';

import Image from 'next/image';
import { type ChangeEvent, useRef } from 'react';
import { Camera } from 'lucide-react';
import { cn } from '@/shared/lib/utils';
import ImageCropModal from '@/shared/components/modals/ImageCropModal';
import { useSession } from 'next-auth/react';
import { COMPANY_IMAGE_CROP } from '../constants';
import { CompanyImageType, TCompanyProfileViewModel } from '../types';
import { useUpdateCompanyImagesFlow } from '../hooks/useUpdateCompanyImagesFlow';
import { useLocale, useTranslations } from 'next-intl';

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

  const {
    picked,
    isSaving,
    pickImage,
    closeCropper,
    handleImageError,
    saveCroppedImage,
  } = useUpdateCompanyImagesFlow({ token });

  const coverRef = useRef<HTMLInputElement>(null);
  const logoRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (
    event: ChangeEvent<HTMLInputElement>,
    type: CompanyImageType,
  ) => {
    const file = event.currentTarget.files?.[0];
    // Reset so picking the same file again still opens the cropper.
    event.currentTarget.value = '';
    if (file) pickImage(file, type);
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
              src={companyProfileData?.cover || '/image.png'}
              alt={t('companyPage.profile.cover-alt')}
              fill
              className="object-cover"
            />
          )}

          <input
            ref={coverRef}
            type="file"
            hidden
            accept="image/*"
            onChange={(event) => handleFileChange(event, 'cover')}
          />

          <button
            type="button"
            aria-label={t('companyPage.profile.images.change-cover')}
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
              src={companyProfileData?.image || '/image.png'}
              alt={t('companyPage.profile.logo-alt')}
              fill
              className="rounded-full object-cover"
            />
          )}

          <input
            ref={logoRef}
            type="file"
            hidden
            accept="image/*"
            onChange={(event) => handleFileChange(event, 'logo')}
          />

          <button
            type="button"
            aria-label={t('companyPage.profile.images.change-logo')}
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
          title={t(`companyPage.profile.images.${picked.type}-crop-title`)}
          description={t(
            `companyPage.profile.images.${picked.type}-crop-description`,
          )}
          {...COMPANY_IMAGE_CROP[picked.type]}
          isPending={isSaving}
          className="sm:max-w-175"
          onConfirm={(area) => void saveCroppedImage(area)}
          onClose={closeCropper}
          onImageError={handleImageError}
        />
      ) : null}
    </div>
  );
};

export default ProfileHeader;
