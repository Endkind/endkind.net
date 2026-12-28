import { privacyStorageKeys } from '@config/privacy'

const storageKey = privacyStorageKeys.searchVisits
export type VisitCounts = Record<string, number>
type StorageAccess = Pick<Storage, 'getItem' | 'setItem'>

function getStorage(): StorageAccess | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage
  } catch {
    return null
  }
}

export function readVisitCounts(storage: StorageAccess | null = getStorage()): VisitCounts {
  if (!storage) {
    return {}
  }

  try {
    const raw = storage.getItem(storageKey)
    if (!raw) {
      return {}
    }

    const parsed: unknown = JSON.parse(raw)
    if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {}
    }

    return Object.fromEntries(
      Object.entries(parsed).filter(
        ([name, count]) =>
          name.length > 0 && typeof count === 'number' && Number.isSafeInteger(count) && count > 0,
      ),
    )
  } catch {
    return {}
  }
}

export function recordPageVisit(routeName: string, storage: StorageAccess | null = getStorage()) {
  if (!storage || routeName.trim().length === 0) {
    return
  }

  const counts = readVisitCounts(storage)
  counts[routeName] = Math.min((counts[routeName] ?? 0) + 1, Number.MAX_SAFE_INTEGER)
  try {
    storage.setItem(storageKey, JSON.stringify(counts))
  } catch {
    return
  }
}
