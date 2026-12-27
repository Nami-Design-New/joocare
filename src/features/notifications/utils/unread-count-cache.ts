import type { QueryClient, QueryKey } from '@tanstack/react-query';
import type { AuthApiRole } from '@/shared/lib/api-endpoints';

// The header's unread count is `unread_notifications_count` from the cached
// profile (`['candidate-profile', locale]` / `['company-profile', locale]`).
function getProfileQueryKey(role: AuthApiRole): QueryKey {
  return [role === 'employer' ? 'company-profile' : 'candidate-profile'];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

// Changes the cached count at once (optimistic update) and returns a function
// that puts the previous value back if the request fails.
export async function updateCachedUnreadCount(
  queryClient: QueryClient,
  role: AuthApiRole,
  update: (count: number) => number,
) {
  const queryKey = getProfileQueryKey(role);
  await queryClient.cancelQueries({ queryKey });
  const snapshot = queryClient.getQueriesData<unknown>({ queryKey });

  queryClient.setQueriesData<unknown>({ queryKey }, (profile: unknown) => {
    if (!isRecord(profile)) return profile;
    const count = Number(profile.unread_notifications_count) || 0;
    return {
      ...profile,
      unread_notifications_count: Math.max(0, update(count)),
    };
  });

  return () => {
    snapshot.forEach(([key, profile]) =>
      queryClient.setQueryData(key, profile),
    );
  };
}

// Reloads the real count from the server.
export function refreshUnreadCount(
  queryClient: QueryClient,
  role: AuthApiRole,
) {
  return queryClient.invalidateQueries({ queryKey: getProfileQueryKey(role) });
}
