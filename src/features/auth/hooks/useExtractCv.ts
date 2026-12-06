import { useMutation } from '@tanstack/react-query';
import { useLocale } from 'next-intl';
import { extractCvService } from '../services/extract-cv-service';
import type { ExtractedCvData } from '../types/extract-cv.types';

export const useExtractCv = (onSuccess: (data: ExtractedCvData) => void) => {
  const locale = useLocale();

  return useMutation({
    mutationFn: (cvPath: string) => extractCvService(cvPath, locale),
    onSuccess: (data) => {
      if (data) onSuccess(data);
    },
  });
};
