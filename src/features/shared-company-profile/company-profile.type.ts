import { JobsListingResponse } from '../jobs/types/jobs.types';

export type CompanyBase = {
  id: number;
  name: string | null;
  image: string | null;
  cover: string | null;
};

export type CompanyProfile = CompanyBase & {
  website: string;
  facebook: string;
  twitter: string;
  linkedin: string;
  instagram: string;
  snapchat: string;
  bio: string | null;
  created_at: string;
  updated_at: string;
  // Sent when the request carries a candidate token (`is_followed`).
  is_followed?: boolean;
  followers_count?: number | null;
};

export type CompanyProfileApiResponse = {
  message: string;
  data: { company: CompanyProfile };
};

export type CompanyJobsResponse = JobsListingResponse;
