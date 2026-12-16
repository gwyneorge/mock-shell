/**
 * Thin `localStorage` helpers.
 *
 * Access can throw in private mode or when storage is disabled, so every read
 * and write is guarded. Persistence is a convenience here, never a requirement.
 */

export function readStored(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

export function writeStored(key: string, value: string): void {
  try {
    localStorage.setItem(key, value)
  } catch {
    /* private mode, no problem */
  }
}
