import { EMPTY_API_VALUE, MISSING_API_VALUE } from '../constants';
import type { ApiValue } from '../types/company-follow.types';

/**
 * Text for a value that may be missing from the API response:
 * `#` when the field is not sent, `-` when it is sent as `null` or empty.
 */
export function formatApiValue<T>(
  value: ApiValue<T>,
  format: (value: T) => string = String,
): string {
  if (value === undefined) return MISSING_API_VALUE;
  if (value === null || value === '') return EMPTY_API_VALUE;
  return format(value);
}
