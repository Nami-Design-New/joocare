export type CountryLookup = {
  id: number | string;
  name?: string | null;
  title?: string | null;
  /** Flag image; null until one is uploaded. */
  image?: string | null;
};
