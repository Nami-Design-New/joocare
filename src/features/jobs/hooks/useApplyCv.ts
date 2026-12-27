import { useTranslations } from 'next-intl';
import { useState } from 'react';
import type { ApplyCvSource } from '../types/job-apply.types';
import { useCandidateCvProfile } from './useCandidateCvProfile';

// CV choice when applying: the profile CV, the CV builder CV, or a file
// uploaded for this application only.
export function useApplyCv() {
  const t = useTranslations('jobDetailsPage.toasts');
  const profileQuery = useCandidateCvProfile();
  const [pickedSource, setPickedSource] = useState<ApplyCvSource | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [uploadedPath, setUploadedPath] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const profileCv = profileQuery.data?.cv ?? null;
  const builderCv = profileQuery.data?.builderCv ?? null;
  const pathBySource: Record<ApplyCvSource, string | null> = {
    profile: profileCv,
    builder: builderCv,
    upload: uploadedPath,
  };
  const source: ApplyCvSource =
    pickedSource ?? (profileCv ? 'profile' : builderCv ? 'builder' : 'upload');
  const cvPath = pathBySource[source];
  const canSubmit = !isUploading && Boolean(cvPath);

  const selectSource = (next: ApplyCvSource) => {
    setPickedSource(next);
    setError(null);
  };

  const handleUploaded = (path: string | null) => {
    setUploadedPath(path);
    setError(null);
    // A new upload is selected; removing it falls back to the default choice.
    setPickedSource((current) =>
      path ? 'upload' : current === 'upload' ? null : current,
    );
  };

  // Returns false (and shows the error) when no CV is ready to send.
  const validate = () => {
    if (canSubmit) return true;
    setError(t('upload-cv-first'));
    return false;
  };

  return {
    profileCv,
    profileCvFileName: profileQuery.data?.cvFileName ?? null,
    builderCv,
    builderCvFileName: profileQuery.data?.builderCvFileName ?? null,
    hasUploadedCv: Boolean(uploadedPath),
    isUploading,
    isLoadingProfile: profileQuery.isLoading,
    profileError: profileQuery.error ? t('failed-load-cv') : null,
    source,
    selectSource,
    files,
    setFiles,
    handleUploaded,
    setIsUploading,
    error,
    setError,
    cvPath,
    validate,
  };
}

export type ApplyCvState = ReturnType<typeof useApplyCv>;
