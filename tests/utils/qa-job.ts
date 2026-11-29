import type { APIRequestContext } from '@playwright/test';
import { uniqueName } from '../data/test-data';
import { backendUrl, readResult, retryOn429 } from './backend-api';

// IDs copied from an existing job on the test server; the job is labelled through
// `specialty_title`, which is free text.
const STEP_ONE = {
  job_title_id: '4',
  professional_license: 'without_medical_license',
  employment_type_id: '2',
  role_category_id: '6',
  category_id: '2',
  seniority_level_id: '18',
  country_id: '5',
  city_id: '167',
  experience_id: '10',
  availability_id: '3',
  has_salary: '0',
  'mandatory_certifications[0]': 'qa-test-certificate',
  'education_levels[0]': '1',
};

const DESCRIPTION = `<p>qa-test- automated QA job. Please ignore. ${'This job is created and deleted by the automated test suite. '.repeat(10)}</p>`;

export type QaJob = { id: number; label: string };

/** Creates and opens a `qa-test-` job as a company user. Delete it with `deleteQaJob`. */
export async function createQaJob(api: APIRequestContext): Promise<QaJob> {
  const label = uniqueName('job');

  const step1 = await readResult(
    await retryOn429(() =>
      api.post(backendUrl('company', 'jobs-step-one'), {
        multipart: { ...STEP_ONE, specialty_title: label },
      }),
    ),
  );
  const data = step1.body?.data as
    | { id?: number; job?: { id?: number } }
    | undefined;
  const id = data?.job?.id ?? data?.id;
  if (!id) {
    throw new Error(
      `Job step one failed: ${step1.body?.message ?? step1.httpStatus}`,
    );
  }
  const job = { id, label };

  try {
    for (const [path, multipart] of [
      [
        `jobs-step-two/${job.id}`,
        { 'skills[0]': '1', description: DESCRIPTION },
      ],
      [`jobs-step-three/${job.id}`, { status: 'open' }],
    ] as const) {
      const result = await readResult(
        await retryOn429(() =>
          api.post(backendUrl('company', path), { multipart }),
        ),
      );
      if ((result.bodyCode ?? result.httpStatus) >= 300) {
        throw new Error(
          `Job ${path} failed: ${result.body?.message ?? result.httpStatus}`,
        );
      }
    }
  } catch (error) {
    await deleteQaJob(api, job);
    throw error;
  }
  return job;
}

export async function deleteQaJob(api: APIRequestContext, job: QaJob) {
  await retryOn429(() => api.delete(backendUrl('company', `jobs/${job.id}`)));
}

type JobRow = { id: number; specialty_title?: string | null };
type JobPage = {
  data?: JobRow[] | { data?: JobRow[]; last_page?: number };
  last_page?: number;
};

/** Deletes every job of this company (open or draft) whose specialty title starts with `qa-test-`. */
export async function deleteLeftoverQaJobs(api: APIRequestContext) {
  const ids = new Set<number>();
  for (const filter of ['', '&status=draft']) {
    for (let page = 1; page <= 10; page++) {
      const list = await readResult(
        await retryOn429(() =>
          api.get(backendUrl('company', `jobs?page=${page}${filter}`)),
        ),
      );
      const body = list.body as JobPage | null;
      const nested = Array.isArray(body?.data) ? undefined : body?.data;
      const rows = Array.isArray(body?.data) ? body.data : (nested?.data ?? []);
      const lastPage = body?.last_page ?? nested?.last_page ?? 1;
      for (const row of rows) {
        if (row.specialty_title?.startsWith('qa-test-')) ids.add(row.id);
      }
      if (rows.length === 0 || page >= lastPage) break;
    }
  }
  for (const id of ids) await deleteQaJob(api, { id, label: '' });
  return [...ids];
}
