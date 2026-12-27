'use client';

import { Edit, Trash2 } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { useState, useTransition } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { toast } from 'sonner';
import DeleteModal from '@/shared/components/modals/DeleteModal';
import { deleteQualificationAction } from '../../actions/qualification-actions';
import { qualificationsQueryKeyPrefix } from '../../hooks/useGetQualifications';
import { removeInfiniteItem } from '../../services/infinite-query-cache';
import type { QualificationViewModel } from '../../types/qualification.types';
import CredentialImage from '../shared/CredentialImage';
import { QualificationModal } from './QualificationModal';

export default function QualificationCard({
  qualification,
  readOnly = false,
}: {
  qualification: QualificationViewModel;
  readOnly?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [deleteQualification, setDeleteQualification] = useState(false);
  const [isPending, startTransition] = useTransition();
  const t = useTranslations();
  const locale = useLocale();
  const queryClient = useQueryClient();

  const handleDeleteQualification = () => {
    const previousQueries = queryClient.getQueriesData({
      queryKey: qualificationsQueryKeyPrefix(locale),
    });

    queryClient.setQueriesData(
      { queryKey: qualificationsQueryKeyPrefix(locale) },
      (current) =>
        removeInfiniteItem<QualificationViewModel>(
          current,
          ['qualifications', 'qualification'],
          qualification.id,
        ),
    );

    startTransition(async () => {
      try {
        const response = await deleteQualificationAction({
          id: qualification.id,
          locale,
        });

        toast.success(
          response.message ?? t('candidatePage.toasts.qualification-deleted'),
        );
        await queryClient.invalidateQueries({
          queryKey: qualificationsQueryKeyPrefix(locale),
        });
        setDeleteQualification(false);
      } catch (error) {
        previousQueries.forEach(([queryKey, data]) => {
          queryClient.setQueryData(queryKey, data);
        });

        const message =
          error instanceof Error
            ? error.message
            : t('candidatePage.toasts.qualification-delete-failed');
        toast.error(message);
      }
    });
  };

  return (
    <>
      <section className="flex flex-col justify-start gap-2 rounded-2xl border bg-white p-2 shadow sm:flex-row sm:items-center">
        <div className="h-38 w-full shrink-0 sm:w-40">
          <CredentialImage
            className="h-full w-full rounded-lg"
            width={160}
            height={152}
            src={qualification.image}
            title={qualification.degree}
          />
        </div>
        <div className="flex flex-1 flex-col gap-1">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-black">
              {qualification.degree}
            </h2>
            {!readOnly && (
              <div className="flex items-center gap-3">
                <Edit
                  onClick={() => setOpen(true)}
                  width={22}
                  height={22}
                  className="cursor-pointer text-muted-foreground"
                />
                <Trash2
                  onClick={() => setDeleteQualification(true)}
                  width={22}
                  height={22}
                  className="cursor-pointer text-red-400"
                />
              </div>
            )}
          </div>
          <p className="text-base">
            {qualification.countryName ??
              t('candidatePage.profile.country-not-provided')}
          </p>
          <p className="text-base">{qualification.university}</p>
          <p className="text-base">
            {qualification.period ?? t('candidatePage.profile.no-period')}
          </p>
        </div>
      </section>

      {open ? (
        <QualificationModal
          label={t('candidatePage.credentials.edit-qualification')}
          open={open}
          onOpenChange={setOpen}
          qualification={qualification}
        />
      ) : null}

      {!readOnly && (
        <DeleteModal
          open={deleteQualification}
          onOpenChange={setDeleteQualification}
          title={t('candidatePage.credentials.delete-qualification-title')}
          description={t(
            'candidatePage.credentials.delete-qualification-description',
          )}
          cancelLabel={t('candidatePage.common.back')}
          onConfirm={handleDeleteQualification}
          isLoading={isPending}
        />
      )}
    </>
  );
}
