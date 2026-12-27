const RELOAD_STORAGE_KEY = 'chunk-load-error-reloaded-at';
const RELOAD_GUARD_MS = 10_000;

export function isChunkLoadError(error: unknown) {
  if (!(error instanceof Error)) return false;

  return (
    error.name === 'ChunkLoadError' ||
    /Loading chunk [\w-]+ failed|Failed to load chunk/i.test(error.message)
  );
}

function readLastReloadAt() {
  try {
    return Number(window.sessionStorage.getItem(RELOAD_STORAGE_KEY)) || 0;
  } catch {
    return 0;
  }
}

function writeLastReloadAt(timestamp: number) {
  try {
    window.sessionStorage.setItem(RELOAD_STORAGE_KEY, String(timestamp));
  } catch {
    // Storage can be unavailable (private mode); the reload still happens once.
  }
}

/**
 * Reloads the page to fetch the latest build after a deploy removed old chunks.
 * Returns false when a reload already happened moments ago, to avoid a reload loop.
 */
export function reloadOnceForChunkLoadError() {
  const now = Date.now();
  if (now - readLastReloadAt() < RELOAD_GUARD_MS) return false;

  writeLastReloadAt(now);
  window.location.reload();
  return true;
}
