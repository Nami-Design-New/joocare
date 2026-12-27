// Applied date as in the design, e.g. "21 December 2026, 4:00 AM".
export function formatApplicationDate(
  value: string | undefined,
  locale: string,
) {
  if (!value || Number.isNaN(Date.parse(value))) return value ?? '';
  return new Intl.DateTimeFormat(locale === 'en' ? 'en-GB' : locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(new Date(value));
}

// True when the date falls on an earlier day than `now` (not just earlier today).
export function isBeforeToday(value: string, now: Date) {
  const time = Date.parse(value);
  if (Number.isNaN(time)) return false;
  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);
  return time < startOfToday.getTime();
}
