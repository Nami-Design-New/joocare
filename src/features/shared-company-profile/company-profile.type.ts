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
  bio: string;
  created_at: string;
  updated_at: string;
  // Not returned by the profile endpoint yet: the follow UI falls back to
  // "not following" and a "#" count until the API adds them.
  is_following?: boolean;
  followers_count?: number;
};

export type CompanyProfileApiResponse = {
  message: string;
  data: { company: CompanyProfile };
};

export type CompanyJobsResponse = JobsListingResponse;
