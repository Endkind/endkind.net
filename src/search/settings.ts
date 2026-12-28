import { searchConfig } from '@config/search'
import { privacyStorageKeys } from '@config/privacy'
import type { SearchSettings } from '@/types/search'

const storageKey = privacyStorageKeys.searchSettings
type StorageAccess = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

function getStorage(): StorageAccess | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage
  } catch {
    return null
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function copyDefaults(): SearchSettings {
  return {
    display: { ...searchConfig.defaults.display },
    searchIn: { ...searchConfig.defaults.searchIn },
  }
}

export function loadSearchSettings(storage: StorageAccess | null = getStorage()): SearchSettings {
  const settings = copyDefaults()
  if (!storage) {
    return settings
  }

  try {
    const raw = storage.getItem(storageKey)
    if (!raw) {
      return settings
    }

    const stored: unknown = JSON.parse(raw)
    if (!isRecord(stored)) {
      return settings
    }

    for (const key of Object.keys(settings.display) as (keyof SearchSettings['display'])[]) {
      const value = isRecord(stored.display) ? stored.display[key] : undefined
      if (typeof value === 'boolean') {
        settings.display[key] = value
      }
    }
    for (const key of Object.keys(settings.searchIn) as (keyof SearchSettings['searchIn'])[]) {
      const value = isRecord(stored.searchIn) ? stored.searchIn[key] : undefined
      if (typeof value === 'boolean') {
        settings.searchIn[key] = value
      }
    }

    if (!Object.values(settings.searchIn).some(Boolean)) {
      settings.searchIn.name = searchConfig.defaults.searchIn.name
    }
  } catch {
    return copyDefaults()
  }

  return settings
}

export function saveSearchSettings(
  settings: SearchSettings,
  storage: StorageAccess | null = getStorage(),
) {
  if (!storage) {
    return
  }

  const differences: Record<string, Record<string, boolean>> = {}
  for (const key of Object.keys(settings.display) as (keyof SearchSettings['display'])[]) {
    if (settings.display[key] !== searchConfig.defaults.display[key]) {
      differences.display ??= {}
      differences.display[key] = settings.display[key]
    }
  }
  for (const key of Object.keys(settings.searchIn) as (keyof SearchSettings['searchIn'])[]) {
    if (settings.searchIn[key] !== searchConfig.defaults.searchIn[key]) {
      differences.searchIn ??= {}
      differences.searchIn[key] = settings.searchIn[key]
    }
  }

  try {
    if (Object.keys(differences).length === 0) {
      storage.removeItem(storageKey)
    } else {
      storage.setItem(storageKey, JSON.stringify(differences))
    }
  } catch {
    return
  }
}

export function resetSearchSettings(storage: StorageAccess | null = getStorage()) {
  try {
    storage?.removeItem(storageKey)
  } catch {
    return
  }
}

export function setSearchFieldEnabled(
  settings: SearchSettings,
  key: keyof SearchSettings['searchIn'],
  enabled: boolean,
) {
  if (
    !enabled &&
    settings.searchIn[key] &&
    Object.values(settings.searchIn).filter(Boolean).length === 1
  ) {
    return false
  }

  settings.searchIn[key] = enabled
  return true
}
