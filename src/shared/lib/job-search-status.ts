// Badge label key and colors of the `/job-search-statuses` values.
export const JOB_SEARCH_STATUSES = [
  {
    value: 'open_to_work',
    label: 'open-to-work',
    backgroundClassName: 'bg-job-status-open',
    borderClassName: 'border-job-status-open',
  },
  {
    value: 'actively_looking',
    label: 'actively-looking',
    backgroundClassName: 'bg-job-status-active',
    borderClassName: 'border-job-status-active',
  },
  {
    value: 'open_to_opportunities',
    label: 'open-to-opportunities',
    backgroundClassName: 'bg-job-status-passive',
    borderClassName: 'border-job-status-passive',
  },
] as const;

export type JobSearchStatus = (typeof JOB_SEARCH_STATUSES)[number]['value'];

// The API sends the status as a plain value or as `{ value, label }`.
export function findJobSearchStatus(status: unknown) {
  const value =
    typeof status === 'object' && status !== null && 'value' in status
      ? status.value
      : status;
  return JOB_SEARCH_STATUSES.find((item) => item.value === value);
}
