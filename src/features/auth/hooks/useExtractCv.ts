import { useMutation } from '@tanstack/react-query';
import { useLocale } from 'next-intl';
import { extractCvService } from '../services/extract-cv-service';

export const useExtractCv = () => {
  const locale = useLocale();

  return useMutation({
    mutationFn: (cvPath: string) => extractCvService(cvPath, locale),
  });
};
