import { getCompanyApiUrl } from '@/shared/lib/api-endpoints';
import {
  apiFetch,
  getTimeZone,
  notifyUnauthorized,
} from '@/shared/lib/fetch-manager';
import type {
  CompanyDashboard,
  CompanyJob,
  DashboardAdminJobs,
  DashboardMonths,
  DashboardPage,
} from '../index.type';
import { readDashboardPage } from '../utils/dashboard-format';

type RequestOptions = { token: string; locale: string };

export async function getCompanyDashboardService({
  token,
  locale,
  months,
}: RequestOptions & { months: DashboardMonths }): Promise<CompanyDashboard> {
  const params = new URLSearchParams({
    applications_month: months.applications,
    duration_month: months.duration,
    cv_downloads_month: months.cvDownloads,
    visits_month: months.visits,
  });
  const result = await apiFetch<CompanyDashboard>(
    getCompanyApiUrl() + '/dashboard?' + params,
    { method: 'GET', locale, token },
  );
  if (!result.ok || !result.data?.data)
    throw new Error(result.message || 'Unable to load dashboard.');
  return result.data.data;
}

// `apiFetch` parses JSON only, so the Excel file is read as a blob here and a
// 401 is passed to the sign-out handler by hand.
export async function exportCompanyDashboardService({
  token,
  locale,
  months,
  recruitersMonth,
}: RequestOptions & {
  months: DashboardMonths;
  recruitersMonth: string;
}): Promise<Blob> {
  const params = new URLSearchParams({
    applications_month: months.applications,
    duration_month: months.duration,
    cv_downloads_month: months.cvDownloads,
    visits_month: months.visits,
    month: recruitersMonth,
  });
  const response = await fetch(
    getCompanyApiUrl() + '/dashboard/export?' + params,
    {
      method: 'GET',
      cache: 'no-store',
      headers: {
        Authorization: `Bearer ${token}`,
        'Accept-Language': locale,
        'X-Timezone': getTimeZone(),
      },
    },
  );
  if (!response.ok) {
    const body: unknown = await response.json().catch(() => null);
    const message =
      body && typeof body === 'object' && 'message' in body
        ? String(body.message)
        : '';
    if (response.status === 401) notifyUnauthorized(message || null);
    throw new Error(message);
  }
  return response.blob();
}

export async function getCompanyJobsService({
  token,
  locale,
  page,
  perPage,
}: RequestOptions & {
  page: number;
  perPage: number;
}): Promise<DashboardPage<CompanyJob>> {
  const params = new URLSearchParams({
    pagination: 'on',
    limit_per_page: String(perPage),
    page: String(page),
  });
  const result = await apiFetch<CompanyJob[]>(
    getCompanyApiUrl() + '/my-jobs?' + params,
    { method: 'GET', locale, token },
  );
  if (!result.ok || !result.data)
    throw new Error(result.message || 'Unable to load jobs.');
  return readDashboardPage<CompanyJob>(result.data, page, perPage);
}

export async function getJobsByAdminService({
  token,
  locale,
  month,
  perPage,
}: RequestOptions & {
  month: string;
  perPage: number;
}): Promise<DashboardPage<DashboardAdminJobs>> {
  const params = new URLSearchParams({
    month,
    pagination: 'on',
    limit_per_page: String(perPage),
    page: '1',
  });
  const result = await apiFetch<DashboardAdminJobs[]>(
    getCompanyApiUrl() + '/dashboard/jobs-by-admin?' + params,
    { method: 'GET', locale, token },
  );
  if (!result.ok || !result.data)
    throw new Error(result.message || 'Unable to load recruiters.');
  return readDashboardPage<DashboardAdminJobs>(result.data, 1, perPage);
}
