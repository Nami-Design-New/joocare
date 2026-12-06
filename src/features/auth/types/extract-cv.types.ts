export type ExtractedCvData = {
  name: string | null;
  email: string | null;
  phone: string | null;
  phone_code: string | null;
  job_title: string | null;
  job_title_id: number | null;
  country: string | null;
  country_id: number | null;
  city: string | null;
  city_id: number | null;
};

export type CvAutofillValues = {
  fullName?: string;
  email?: string;
  phoneNumber?: string;
  jobTitle?: string;
  otherJobTitle?: string;
  country?: string;
  city?: string;
};

export type CvAutofillOptionLabels = {
  jobTitle?: { value: string; label: string };
  country?: { value: string; label: string };
  city?: { value: string; label: string };
};
