import type { AuthApiRole } from '@/shared/lib/api-endpoints';
import type { Notification } from '../notifications.types';

const BUSINESS_VERIFICATION_PATH =
  '/company/account-settings/business-verification';
const BUSINESS_VERIFICATION_ACTIONS = new Set([
  'expired_commercial_registration',
  'expired_license',
  'rejected_profile',
]);
const CANDIDATE_ASSESSMENT_PATH = '/candidate/assessment';
const NUMERIC_ID = /^\d+$/;

// What routing needs from a notification, whether it comes from the list API
// (`action`, `data.job_id`, `data.assessment_id`) or from a push's `data`
// (`action`, `job_id`).
export type NotificationTarget = {
  action: string;
  jobId?: string | number | null;
  assessmentId?: string | number | null;
};

// The page a notification opens, without the locale, or `null` when it has
// none. Shared by the drawer, the in-app toast and the system notification.
export function getNotificationDestination(
  role: AuthApiRole,
  { action: rawAction, jobId: rawJobId, assessmentId }: NotificationTarget,
): string | null {
  const action = rawAction.trim().toLowerCase();

  if (role === 'candidate') {
    const id = String(assessmentId ?? '').trim();
    return action === 'assessment_assigned' && NUMERIC_ID.test(id)
      ? `${CANDIDATE_ASSESSMENT_PATH}/${id}`
      : null;
  }

  if (BUSINESS_VERIFICATION_ACTIONS.has(action)) {
    return BUSINESS_VERIFICATION_PATH;
  }

  const jobId = String(rawJobId ?? '').trim();
  if (action === 'received_application' && NUMERIC_ID.test(jobId)) {
    return `/company/job/candidates/${jobId}`;
  }

  return null;
}

export function getListNotificationTarget(
  notification: Notification,
): NotificationTarget {
  return {
    action: notification.action,
    jobId: notification.data?.job_id,
    assessmentId: notification.data?.assessment_id,
  };
}

// A push as the app receives it. `action` and `jobId` come from the push's
// `data`; when they are missing, the push is matched to the list by its text.
export type PushedNotification = {
  title: string;
  body: string;
  action?: string;
  jobId?: string;
};

// Finds the list item with the same title and text (newest first, unread
// preferred), to mark it read and, if the push has no `action`, to route it.
export function findPushedNotification(
  notifications: Notification[],
  { title, body }: PushedNotification,
): Notification | null {
  const wantedTitle = title.trim();
  const wantedBody = body.trim();
  if (!wantedTitle) return null;

  const matches = notifications.filter(
    (item) =>
      item.title.trim() === wantedTitle &&
      (!wantedBody || item.message.trim() === wantedBody),
  );

  return matches.find((item) => !item.is_read) ?? matches[0] ?? null;
}
