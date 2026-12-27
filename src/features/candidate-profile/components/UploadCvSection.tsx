'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { Button } from '@/shared/components/ui/button';
import { File, Eye } from 'lucide-react';
import { useFormatter, useLocale, useTranslations } from 'next-intl';
import { useSession } from 'next-auth/react';
import { toast } from 'sonner';
import { downloadCv } from '@/features/jobs/services/download-cv-service';
import { downloadFile } from '@/shared/lib/download-file';
import { getFileNameFromUrl } from '@/shared/lib/file-name';
import { resolveStorageUrl } from '@/shared/lib/storage-url';
import { storeUploadedFile } from '@/shared/services/store-uploaded-file-service';
import CVModal from './CVModal';
import { deleteCvAction, updateCvAction } from '../actions/cv-actions';
import { getReadableFileSize } from '../utils/file-size';
import { createCvSchema } from '../validation/cv-schema';

function getShortFileName(fileName: string) {
  const trimmedName = fileName.trim();

  if (!trimmedName) {
    return 'CV';
  }

  const lastDotIndex = trimmedName.lastIndexOf('.');
  const hasExtension = lastDotIndex > 0;
  const extension = hasExtension ? trimmedName.slice(lastDotIndex + 1) : '';
  const baseName = hasExtension
    ? trimmedName.slice(0, lastDotIndex)
    : trimmedName;

  if (baseName.length <= 14) {
    return trimmedName;
  }

  const shortBase = `${baseName.slice(0, 6)}...${baseName.slice(-4)}`;

  return extension ? `${shortBase}.${extension}` : shortBase;
}

function resolveDownloadFileName(rawName: string, fallback: string) {
  const trimmedName = rawName.trim();

  if (!trimmedName) {
    return fallback;
  }

  if (/^https?:\/\//i.test(trimmedName)) {
    return getFileNameFromUrl(trimmedName) || fallback;
  }

  return trimmedName;
}

type UploadCvSectionProps = {
  cvUrl: string | null;
  cvFileName: string | null;
  cvFileSize: number | null;
};

const UploadCvSection = ({
  cvUrl,
  cvFileName,
  cvFileSize,
}: UploadCvSectionProps) => {
  const t = useTranslations();
  const format = useFormatter();
  const [currentCvUrl, setCurrentCvUrl] = useState<string | null>(cvUrl);
  const [selectedCvFile, setSelectedCvFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [open, setOpen] = useState(false);
  const locale = useLocale();
  const cvValidationSchema = useMemo(
    () =>
      createCvSchema({
        invalidType: t('authPage.validation.cv-invalid-type'),
        invalidSize: t('authPage.validation.max-file-size-5mb'),
      }),
    [t],
  );
  const { data: session } = useSession();
  const objectUrlRef = useRef<string | null>(null);

  useEffect(() => {
    setCurrentCvUrl(cvUrl);
  }, [cvUrl]);

  useEffect(() => {
    if (!selectedCvFile) {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }
      return;
    }

    const nextObjectUrl = URL.createObjectURL(selectedCvFile);

    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
    }

    objectUrlRef.current = nextObjectUrl;

    return () => {
      if (objectUrlRef.current === nextObjectUrl) {
        URL.revokeObjectURL(nextObjectUrl);
        objectUrlRef.current = null;
      }
    };
  }, [selectedCvFile]);

  const displayUrl = objectUrlRef.current ?? resolveStorageUrl(currentCvUrl);
  const hasCv = Boolean(selectedCvFile || currentCvUrl);
  // CVs uploaded before the API stored the original name only have the URL one.
  const fileName =
    selectedCvFile?.name || cvFileName || getFileNameFromUrl(currentCvUrl);
  const fileSize = selectedCvFile?.size ?? cvFileSize;
  const readableSize = fileSize ? getReadableFileSize(fileSize) : null;

  // open file picker
  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  // handle file change
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validation = cvValidationSchema.safeParse({ cv: file });
    if (!validation.success) {
      toast.error(
        validation.error.issues[0]?.message ||
          t('candidatePage.toasts.invalid-cv-file'),
      );
      e.target.value = '';
      return;
    }

    try {
      setIsUploading(true);
      const uploadedFile = await storeUploadedFile({
        file,
        locale,
      });

      const payload = new FormData();
      payload.append('cv', uploadedFile.path);
      payload.append('locale', locale);
      const response = await updateCvAction(payload, session?.accessToken);

      setSelectedCvFile(file);
      setCurrentCvUrl(uploadedFile.path);
      setOpen(false);
      toast.success(response.message);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : t('candidatePage.toasts.upload-cv-failed');
      toast.error(message);
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  // view file
  const handleView = () => {
    if (!hasCv) return;
    setOpen(true);
  };

  // download file
  const handleDownload = async () => {
    if (!displayUrl || isDownloading) return;

    const downloadName = resolveDownloadFileName(
      fileName,
      t('candidatePage.profile.cv-file-name'),
    );

    // Local object URLs are same-origin, so the browser honors `a.download`.
    if (displayUrl.startsWith('blob:')) {
      downloadFile(displayUrl, downloadName);
      return;
    }

    try {
      setIsDownloading(true);
      await downloadCv({
        url: displayUrl,
        fileName: downloadName,
        locale,
        errorMessage: t('candidatePage.toasts.download-cv-failed'),
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : t('candidatePage.toasts.download-cv-failed');
      toast.error(message);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleDelete = async () => {
    try {
      setIsDeleting(true);
      const response = await deleteCvAction(locale, session?.accessToken);

      setSelectedCvFile(null);
      setCurrentCvUrl(null);
      setOpen(false);
      toast.success(response.message);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : t('candidatePage.toasts.delete-cv-failed');
      toast.error(message);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      {/* hidden input */}
      <input
        type="file"
        accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
      />

      {!hasCv ? (
        // ================= NO CV =================
        <Button
          variant="outline"
          size="pill"
          onClick={handleUploadClick}
          disabled={isUploading}
          className="w-full border-secondary text-base font-semibold text-secondary"
        >
          {isUploading
            ? t('candidatePage.common.uploading')
            : t('jobDetailsPage.upload-cv')}
        </Button>
      ) : (
        // ================= HAS CV =================
        <section className="flex flex-col gap-2 bg-[#09760A05] p-6">
          {/* File Info */}
          <div className="flex items-center justify-center gap-2 rounded-[8px] bg-white p-5 shadow">
            <Image
              src={'/assets/pdf_file.svg'}
              alt={t('candidatePage.profile.pdf-file')}
              width={24}
              height={24}
            />

            <bdi className="text-xs md:text-sm" title={fileName}>
              {getShortFileName(fileName)}
            </bdi>

            {readableSize && (
              <span className="text-xs font-semibold text-primary md:text-sm">
                {t(`candidatePage.profile.file-size-${readableSize.unit}`, {
                  size: format.number(readableSize.value, {
                    maximumFractionDigits: 1,
                  }),
                })}
              </span>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            <Button
              variant="secondary"
              onClick={handleDownload}
              disabled={isDownloading}
              className="flex h-8 flex-1 items-center justify-center gap-1 rounded-full text-[10px] md:text-xs"
            >
              <File className="h-3 w-3" />
              {t('candidatePage.common.download')}
            </Button>

            <Button
              variant="outline"
              onClick={handleView}
              className="flex h-8 flex-1 items-center justify-center gap-1 rounded-full text-[10px] md:text-[12px]"
            >
              <Eye className="h-3 w-3" />
              {t('candidatePage.common.view')}
            </Button>
          </div>
        </section>
      )}

      {hasCv && (
        <CVModal
          open={open}
          onOpenChange={setOpen}
          title={t('candidatePage.profile.view-cv')}
          url={displayUrl ?? undefined}
          fileName={fileName}
          handleDownload={handleDownload}
          handleUploadClick={handleUploadClick}
          handleDelete={handleDelete}
          isDownloading={isDownloading}
          isDeleting={isDeleting}
          isUploading={isUploading}
        />
      )}
    </>
  );
};

export default UploadCvSection;
