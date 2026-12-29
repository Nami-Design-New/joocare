'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { useMemo, useState, useTransition } from 'react';
import {
  Controller,
  type SubmitHandler,
  useForm,
  useWatch,
} from 'react-hook-form';
import { useLocale, useTranslations } from 'next-intl';
import { toast } from 'sonner';
import DateFormField from '@/shared/components/DateFormField';
import { InputField } from '@/shared/components/InputField';
import { StoredFilepondUpload } from '@/shared/components/StoredFilepondUpload';
import { Button } from '@/shared/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { storeUploadedFileAction } from '@/features/candidate-settings/actions/basic-info-actions';
import {
  createCertificateAction,
  updateCertificateAction,
} from '../../actions/certificate-actions';
import { certificatesQueryKeyPrefix } from '../../hooks/useGetCertificates';
import {
  prependInfiniteItem,
  replaceInfiniteItem,
} from '../../services/infinite-query-cache';
import type {
  CertificateFormValues,
  CertificateViewModel,
} from '../../types/certificate.types';
import {
  createCertificateSchema,
  type CertificateSchemaOutput,
  type CertificateSchemaValues,
} from '../../validation/certificate-schema';

interface CertificateModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  label: string;
  certificate?: CertificateViewModel | null;
}

const EMPTY_FORM: CertificateFormValues = {
  name: '',
  company: '',
  startDate: '',
  endDate: '',
  image: [],
};

function toFormState(
  certificate?: CertificateViewModel | null,
): CertificateFormValues {
  if (!certificate) {
    return EMPTY_FORM;
  }

  return {
    name: certificate.name,
    company: certificate.company,
    startDate: certificate.startDate ?? '',
    endDate: certificate.endDate ?? '',
    image: [],
  };
}

function buildOptimisticCertificate({
  certificate,
  name,
  company,
  startDate,
  endDate,
  image,
}: {
  certificate?: CertificateViewModel | null;
  name: string;
  company: string;
  startDate: string;
  endDate?: string;
  image?: string | null;
}): CertificateViewModel {
  const startLabel = new Date(startDate).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
  });
  const endLabel = endDate
    ? new Date(endDate).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
      })
    : 'Present';

  return {
    id: certificate?.id ?? `temp-${Date.now()}`,
    name,
    company,
    startDate,
    endDate: endDate ?? null,
    period: `${startLabel} - ${endLabel}`,
    image: image ?? certificate?.image ?? null,
  };
}

export function CertificateModal({
  open,
  onOpenChange,
  label,
  certificate,
}: CertificateModalProps) {
  const t = useTranslations();
  const locale = useLocale();
  const queryClient = useQueryClient();
  const [isPending, startTransition] = useTransition();
  const [storedImagePath, setStoredImagePath] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [showExistingImage, setShowExistingImage] = useState(
    Boolean(certificate?.image),
  );
  const certificateFormSchema = useMemo(
    () =>
      createCertificateSchema({
        requireImage: !(certificate?.image && showExistingImage),
        messages: {
          nameMin: t('candidateValidation.certificate-name-min'),
          nameMax: t('candidateValidation.certificate-name-max'),
          companyMin: t('candidateValidation.issuing-organization-min'),
          companyMax: t('candidateValidation.issuing-organization-max'),
          startDateRequired: t('candidateValidation.start-date-required'),
          imageRequired: t('candidateValidation.certificate-image-required'),
          oneImageOnly: t('candidateValidation.one-image-only'),
          imageType: t('candidateValidation.image-jpg-png'),
          imageSize: t('candidateValidation.image-max-5mb'),
          startDatePast: t('candidateValidation.start-date-past'),
          endDateAfterStart: t('candidateValidation.end-date-after-start'),
        },
      }),
    [certificate?.image, showExistingImage, t],
  );
  const {
    register,
    control,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<CertificateSchemaValues, undefined, CertificateSchemaOutput>({
    resolver: zodResolver(certificateFormSchema),
    defaultValues: toFormState(certificate),
  });
  const startDate = useWatch({ control, name: 'startDate' });

  const onSubmit: SubmitHandler<CertificateSchemaOutput> = (form) => {
    const keepsSavedImage = Boolean(certificate?.image) && showExistingImage;

    // The new image isn't on the server (upload cancelled or failed).
    if (!keepsSavedImage && !storedImagePath) {
      setError('image', {
        type: 'manual',
        message: t('candidateValidation.image-not-uploaded'),
      });
      return;
    }

    const imagePayload = certificate?.id
      ? (storedImagePath ?? undefined)
      : (storedImagePath ??
        (showExistingImage ? (certificate?.image ?? null) : null));

    const payload = {
      name: form.name.trim(),
      company: form.company.trim(),
      startDate: form.startDate,
      endDate: form.endDate?.trim() || undefined,
      image: imagePayload,
      locale,
    };
    const optimisticCertificate = buildOptimisticCertificate({
      certificate,
      ...payload,
    });
    const previousQueries = queryClient.getQueriesData({
      queryKey: certificatesQueryKeyPrefix(locale),
    });

    queryClient.setQueriesData(
      { queryKey: certificatesQueryKeyPrefix(locale) },
      (current) =>
        certificate?.id
          ? replaceInfiniteItem<CertificateViewModel>(
              current,
              ['certifications', 'certificates'],
              optimisticCertificate,
            )
          : prependInfiniteItem<CertificateViewModel>(
              current,
              ['certifications', 'certificates'],
              optimisticCertificate,
            ),
    );

    startTransition(async () => {
      try {
        const response = certificate?.id
          ? await updateCertificateAction({
              id: certificate.id,
              ...payload,
            })
          : await createCertificateAction(payload);

        toast.success(
          response.message ??
            (certificate?.id
              ? t('candidatePage.toasts.certificate-updated')
              : t('candidatePage.toasts.certificate-added')),
        );
        onOpenChange(false);
        await queryClient.invalidateQueries({
          queryKey: certificatesQueryKeyPrefix(locale),
        });
      } catch (error) {
        previousQueries.forEach(([queryKey, data]) => {
          queryClient.setQueryData(queryKey, data);
        });

        const message =
          error instanceof Error
            ? error.message
            : t('candidatePage.toasts.certificate-save-failed');
        toast.error(message);
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-w-175 flex-col gap-5">
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
          <DialogHeader>
            <DialogTitle className="text-2xl text-black sm:text-[28px]">
              {label}
            </DialogTitle>
          </DialogHeader>

          <Controller
            name="image"
            control={control}
            render={({ field }) => (
              <StoredFilepondUpload
                label={t('candidatePage.profile.upload-image')}
                files={field.value}
                onChange={field.onChange}
                required={!(certificate?.image && showExistingImage)}
                allowMultiple={false}
                maxFiles={1}
                allowImagePreview
                acceptedFileTypes={['image/png', 'image/jpeg', 'image/jpg']}
                processFile={async (file) => {
                  const uploadFormData = new FormData();
                  uploadFormData.append('image', file);
                  return storeUploadedFileAction(uploadFormData, locale);
                }}
                onStoredPathChange={(path) => {
                  setStoredImagePath(path);
                  if (path) {
                    clearErrors('image');
                    setShowExistingImage(false);
                  }
                }}
                onUploadError={(message) => {
                  if (!message) {
                    clearErrors('image');
                    return;
                  }

                  setError('image', {
                    type: 'server',
                    message,
                  });
                }}
                existingFileUrl={
                  showExistingImage ? (certificate?.image ?? null) : null
                }
                existingFileLabel={
                  certificate?.name ??
                  t('candidatePage.credentials.certificate-image')
                }
                onExistingFileRemove={() => {
                  setShowExistingImage(false);
                  setStoredImagePath(null);
                  field.onChange([]);
                }}
                error={errors.image?.message}
                onUploadingChange={setIsUploading}
              />
            )}
          />

          <InputField
            id="certificateName"
            label={t('candidatePage.credentials.certificate-name')}
            type="text"
            placeholder={t(
              'candidatePage.credentials.certificate-name-placeholder',
            )}
            {...register('name')}
            error={errors.name?.message}
          />

          <InputField
            id="issuingOrganization"
            label={t('candidatePage.credentials.issuing-organization')}
            type="text"
            placeholder={t(
              'candidatePage.credentials.issuing-organization-placeholder',
            )}
            {...register('company')}
            error={errors.company?.message}
          />

          <div className="flex flex-col items-center justify-between gap-2 md:flex-row">
            <DateFormField
              id="startDate"
              name="startDate"
              control={control}
              label={t('candidatePage.profile.start-date')}
              maxDate={new Date()}
            />
            <DateFormField
              id="endDate"
              name="endDate"
              control={control}
              label={t('candidatePage.profile.end-date')}
              minDate={startDate}
            />
          </div>

          <DialogFooter className="flex items-center justify-center!">
            <Button
              className="w-1/3"
              size="pill"
              type="submit"
              disabled={isPending || isUploading}
            >
              {isUploading
                ? t('common.uploading')
                : isPending
                  ? t('candidatePage.common.saving')
                  : certificate?.id
                    ? t('common.save')
                    : t('candidatePage.common.add')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
