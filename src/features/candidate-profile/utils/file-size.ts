const BYTES_PER_KB = 1024;
const BYTES_PER_MB = BYTES_PER_KB * 1024;

// Size in the unit it reads best in (114695 → 112 KB, 2621440 → 2.5 MB).
export function getReadableFileSize(bytes: number) {
  return bytes < BYTES_PER_MB
    ? { unit: 'kb' as const, value: bytes / BYTES_PER_KB }
    : { unit: 'mb' as const, value: bytes / BYTES_PER_MB };
}
