import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import type { Area } from 'react-easy-crop';
import { toast } from 'sonner';
import { useUploadImage } from '@/shared/hooks/useUploadImage';
import { cropImageToFile } from '@/shared/lib/crop-image';
import type { CompanyImageType } from '../types';
import { useUpdateImageAndCover } from './useUpdateImageAndCover';

type Params = {
  token: string;
};

type PickedImage = {
  type: CompanyImageType;
  file: File;
  src: string;
};

// Pick a logo or cover, crop it, then upload it and save it to the profile.
export function useUpdateCompanyImagesFlow({ token }: Params) {
  const t = useTranslations('companyPage.profile.images');
  const { mutateAsync: uploadImage } = useUploadImage();
  const { mutateAsync: updateImages } = useUpdateImageAndCover({ token });
  const [picked, setPicked] = useState<PickedImage | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!picked) return;
    return () => URL.revokeObjectURL(picked.src);
  }, [picked]);

  async function saveCroppedImage(area: Area) {
    if (!picked || isSaving) return;
    const { type, file, src } = picked;
    setIsSaving(true);
    try {
      const cropped = await cropImageToFile(
        src,
        area,
        file.name,
        file.type === 'image/png' ? 'image/png' : 'image/jpeg',
      );
      const uploadRes = await uploadImage(cropped);
      const imagePath: unknown = uploadRes.data?.data?.image;
      if (typeof imagePath !== 'string' || !imagePath) {
        throw new Error('Upload failed');
      }

      await updateImages(
        type === 'cover' ? { cover: imagePath } : { image: imagePath },
      );
      toast.success(t(`${type}-updated`));
      setPicked(null);
    } catch {
      // Keep the crop window open so the user can retry.
      toast.error(t('update-failed'));
    } finally {
      setIsSaving(false);
    }
  }

  return {
    picked,
    isSaving,
    pickImage: (file: File, type: CompanyImageType) =>
      setPicked({ type, file, src: URL.createObjectURL(file) }),
    closeCropper: () => setPicked(null),
    handleImageError: () => {
      setPicked(null);
      toast.error(t('unreadable-image'));
    },
    saveCroppedImage,
  };
}
