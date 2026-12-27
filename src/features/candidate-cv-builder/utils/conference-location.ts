type ConferenceLocation = {
  countryLabel?: string;
  cityLabel?: string;
};

const SEPARATOR = ', ';
// The last comma (saved Arabic locations use the Arabic one).
const LAST_COMMA = /^(.*)[,،]([^,،]*)$/;

// The API stores a conference location as one text: "City, Country".
export function formatConferenceLocation({
  cityLabel,
  countryLabel,
}: ConferenceLocation) {
  return [cityLabel, countryLabel].filter(Boolean).join(SEPARATOR);
}

// Splits a saved location back. It has no lookup ids, so the names are used as
// the select values until another option is chosen.
export function parseConferenceLocation(location: string) {
  const match = LAST_COMMA.exec(location.trim());
  const city = match?.[1].trim() ?? '';
  const country = (match?.[2] ?? location).trim();

  return { country, countryLabel: country, city, cityLabel: city };
}
