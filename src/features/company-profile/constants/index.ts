import type { CompanyImageType } from '../types';

// Crop shape of each company image. The cover box is fluid, so its ratio sits
// between the widths it is shown at on desktop.
export const COMPANY_IMAGE_CROP: Record<
  CompanyImageType,
  { aspect: number; cropShape: 'rect' | 'round' }
> = {
  cover: { aspect: 3, cropShape: 'rect' },
  logo: { aspect: 1, cropShape: 'round' },
};
