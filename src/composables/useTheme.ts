import { computed, ref } from 'vue'
import { privacyStorageKeys } from '@config/privacy'
import type { ThemeName } from '@config/theme'

export const themeStorageKey = privacyStorageKeys.theme
export const availableThemes = __DAISYUI_THEME_CONFIG__.themes as readonly ThemeName[]
export type ThemeSelection = ThemeName | 'system'

const selectedTheme = ref<ThemeSelection>('system')
const prefersDark = ref(false)
const defaultTheme = __DAISYUI_THEME_CONFIG__.defaultTheme as ThemeName
const darkTheme = __DAISYUI_THEME_CONFIG__.darkTheme as ThemeName
const displayedTheme = computed<ThemeName>(() =>
  selectedTheme.value === 'system'
    ? prefersDark.value
      ? darkTheme
      : defaultTheme
    : selectedTheme.value,
)

let initialized = false
let mediaQuery: MediaQueryList | undefined

function readStoredTheme(): ThemeSelection {
  try {
    const storedTheme = window.localStorage.getItem(themeStorageKey)
    if (storedTheme === 'system') {
      window.localStorage.removeItem(themeStorageKey)
      return 'system'
    }

    if (storedTheme && availableThemes.some((theme) => theme === storedTheme)) {
      return storedTheme as ThemeName
    }

    if (storedTheme) {
      window.localStorage.removeItem(themeStorageKey)
    }
  } catch {
    return 'system'
  }

  return 'system'
}

function applyTheme() {
  if (selectedTheme.value === 'system') {
    document.documentElement.removeAttribute('data-theme')
    return
  }

  document.documentElement.setAttribute('data-theme', selectedTheme.value)
}

export function initializeTheme() {
  if (initialized || typeof window === 'undefined') {
    return
  }

  selectedTheme.value = readStoredTheme()
  mediaQuery = window.matchMedia?.('(prefers-color-scheme: dark)')
  prefersDark.value = mediaQuery?.matches ?? false
  mediaQuery?.addEventListener('change', (event) => {
    prefersDark.value = event.matches
  })
  applyTheme()
  initialized = true
}

export function selectTheme(theme: ThemeSelection) {
  initializeTheme()
  if (theme !== 'system' && !availableThemes.includes(theme)) {
    return
  }

  selectedTheme.value = theme
  try {
    if (theme === 'system') {
      window.localStorage.removeItem(themeStorageKey)
    } else {
      window.localStorage.setItem(themeStorageKey, theme)
    }
  } catch {
    // Theme changes still apply when storage is unavailable.
  }
  applyTheme()
}

export function useTheme() {
  initializeTheme()
  return { selectedTheme, displayedTheme, availableThemes, selectTheme }
}
