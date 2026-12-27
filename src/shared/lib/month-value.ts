// Earliest year a month value can have.
export const MIN_MONTH_YEAR = 1900;

const MONTH_VALUE_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

/** True for a well-formed `YYYY-MM` value from MIN_MONTH_YEAR on. */
export function isMonthValue(value: string) {
  return (
    MONTH_VALUE_PATTERN.test(value) &&
    Number(value.slice(0, 4)) >= MIN_MONTH_YEAR
  );
}
