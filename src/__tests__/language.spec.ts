import { afterEach, describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { createMemoryHistory, createRouter } from 'vue-router'
import {
  availableLanguages,
  fallbackLanguage,
  getLanguageBySlug,
  getLanguageFromBrowser,
  getLocaleFromSlug,
  getPreferredLanguage,
  domainLanguages,
} from '@config/language'
import { getDaisyUiThemeConfig } from '@config/theme'
import { availableThemes, initializeTheme, selectTheme, useTheme } from '@/composables/useTheme'
import {
  buildLocaleMessages,
  i18n,
  loadLanguageMessages,
  loadLanguagePair,
  setActiveLanguage,
} from '@/i18n'
import { getLanguageFromPath, localizedRouteTarget, stripLanguagePrefixes } from '@/router/language'
import router from '../router'
import themeOrder from 'daisyui/functions/themeOrder'

const styleSource = readFileSync('src/css/style.css', 'utf8')

const german = getLanguageBySlug('de-de')!
const english = getLanguageBySlug('en-us')!

afterEach(() => {
  selectTheme('system')
  setActiveLanguage(english)
})

it('tracks system color-scheme changes while System is selected', () => {
  const originalMatchMedia = Object.getOwnPropertyDescriptor(window, 'matchMedia')
  let updatePreference: ((event: MediaQueryListEvent) => void) | undefined
  const mediaQuery = {
    matches: false,
    addEventListener: (_event: string, listener: (event: MediaQueryListEvent) => void) => {
      updatePreference = listener
    },
  } as unknown as MediaQueryList

  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: () => mediaQuery,
  })

  try {
    initializeTheme()
    const { displayedTheme } = useTheme()
    expect(displayedTheme.value).toBe('light')
    updatePreference?.({ matches: true } as MediaQueryListEvent)
    expect(displayedTheme.value).toBe('dark')
  } finally {
    selectTheme('system')
    if (originalMatchMedia) {
      Object.defineProperty(window, 'matchMedia', originalMatchMedia)
    } else {
      Reflect.deleteProperty(window, 'matchMedia')
    }
  }
})

describe('language selection', () => {
  it('respects explicit URL prefixes and does not treat regular paths as languages', () => {
    expect(getLanguageFromPath('/de-de/docker/papermc')).toEqual(german)
    expect(getLanguageFromPath('/docker/')).toBeUndefined()
    expect(getLanguageFromPath('/not-a-language/docker')).toBeUndefined()
  })

  it('resolves domains before browser preferences and ignores hostname ports', () => {
    expect(
      getPreferredLanguage('docs.example.test:8443', ['en-US'], {
        'docs.example.test': 'de-de',
      }),
    ).toEqual(german)
    expect(
      getPreferredLanguage('docs.example.test', ['fr-FR', 'de-AT'], {
        'docs.example.test': 'invalid' as 'de-de',
      }),
    ).toEqual(german)
  })

  it('uses the configured default language for each Endkind hostname', () => {
    expect(domainLanguages).toEqual({
      'endkind.de': 'de-de',
      'www.endkind.de': 'de-de',
      'endkind.com': 'en-us',
      'www.endkind.com': 'en-us',
    })

    for (const [hostname, slug] of Object.entries(domainLanguages)) {
      expect(getPreferredLanguage(hostname, ['fr-FR'])).toEqual(getLanguageBySlug(slug))
      expect(getPreferredLanguage(`${hostname}:8443`, ['fr-FR'])).toEqual(getLanguageBySlug(slug))
    }

    expect(getLanguageFromPath('/en-us/docker/papermc')).toEqual(english)
  })

  it('checks browser preferences in order and falls back globally', () => {
    expect(getLanguageFromBrowser(['fr-FR', 'de-AT'])).toEqual(german)
    expect(getLanguageFromBrowser(['de-AT'])).toEqual(german)
    expect(getPreferredLanguage('unknown.test', ['fr-FR'])).toEqual(english)
    expect(fallbackLanguage).toBe('en-us')
  })

  it('derives canonical locales from lowercase slugs, including multiple subtags', () => {
    expect(getLocaleFromSlug(german.slug)).toBe('de-DE')
    expect(getLocaleFromSlug(english.slug)).toBe('en-US')
    expect(getLocaleFromSlug('zh-hant-tw')).toBe('zh-Hant-TW')
  })

  it('keeps new translation folders unavailable until their language is configured', () => {
    expect(availableLanguages.map(({ slug }) => slug)).toEqual(['de-de', 'en-us'])
  })

  it('preserves a nested route, query, and hash when creating a localized link', () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        {
          path: '/:language(de-de|en-us)?/docker/:page',
          name: 'docker-page',
          component: {},
        },
      ],
    })
    const target = localizedRouteTarget(
      router,
      {
        name: 'docker-page',
        params: { page: 'papermc' },
        query: { source: 'nav' },
        hash: '#setup',
      },
      german,
    )

    expect(router.resolve(target).fullPath).toBe('/de-de/docker/papermc?source=nav#setup')
    expect(stripLanguagePrefixes('/de-de/en-us/docker/papermc')).toBe('/docker/papermc')
  })

  it('adds a domain-selected prefix without losing query/hash and lets an explicit URL win', async () => {
    const hostname = window.location.hostname
    const previousLanguage = domainLanguages[hostname]
    domainLanguages[hostname] = 'en-us'

    try {
      await router.push('/docker/papermc?version=1#setup')
      expect(router.currentRoute.value.fullPath).toBe('/en-us/docker/papermc?version=1#setup')
      expect(document.documentElement.lang).toBe('en-US')

      await router.push('/de-de/docker/papermc?version=1#setup')
      expect(router.currentRoute.value.fullPath).toBe('/de-de/docker/papermc?version=1#setup')
      expect(document.documentElement.lang).toBe('de-DE')
    } finally {
      if (previousLanguage === undefined) {
        delete domainLanguages[hostname]
      } else {
        domainLanguages[hostname] = previousLanguage
      }
    }
  })
})

describe('translation loading', () => {
  it('derives nested namespaces from JSON paths and preserves nested keys', () => {
    const testMessages = {
      path: '/project/src/lang/de-de/docker/papermc.json',
      messages: { installation: { title: 'Installation' }, title: 'PaperMC' },
    }
    const result = buildLocaleMessages([testMessages], german)

    expect(result).toMatchObject({
      docker: { papermc: { installation: { title: 'Installation' }, title: 'PaperMC' } },
    })
  })

  it('reports both source paths when separate files define the same key', () => {
    const firstPath = '/project/src/lang/de-de/docker.json'
    const secondPath = '/project/src/lang/de-de/docker/index.json'

    expect(() =>
      buildLocaleMessages(
        [
          { path: firstPath, messages: { index: { title: 'Overview' } } },
          { path: secondPath, messages: { title: 'Docker' } },
        ],
        german,
      ),
    ).toThrow(new RegExp(`${firstPath}.*${secondPath}|${secondPath}.*${firstPath}`))
  })

  it('loads only configured locales and reuses a language load', async () => {
    const firstLoad = loadLanguageMessages(german)
    const secondLoad = loadLanguageMessages(german)
    expect(firstLoad).toBe(secondLoad)
    await loadLanguagePair(german)
    setActiveLanguage(german)
    expect(i18n.global.locale.value).toBe('de-DE')
    expect(document.documentElement.lang).toBe('de-DE')
    expect(i18n.global.t('common.back')).toBe('Zurück')
    expect(i18n.global.t('navbar.selectTheme')).toBe('Farbschema auswählen')
  })

  it('falls back to the configured language when a message is missing', async () => {
    await loadLanguagePair(german)
    const fallbackMessages = JSON.parse(
      JSON.stringify(i18n.global.getLocaleMessage('en-US')),
    ) as Record<string, unknown>
    i18n.global.mergeLocaleMessage('en-US', { common: { fallbackProbe: 'English fallback' } })
    setActiveLanguage(german)

    try {
      expect(i18n.global.t('common.fallbackProbe')).toBe('English fallback')
    } finally {
      i18n.global.setLocaleMessage('en-US', fallbackMessages)
    }
  })
})

describe('theme selection', () => {
  it('derives enabled themes from daisyUI options and handles all built-in themes', () => {
    expect(availableThemes).toEqual(getDaisyUiThemeConfig(styleSource).themes)

    const allThemes = getDaisyUiThemeConfig('@plugin "daisyui" { themes: all; }')
    expect(allThemes.themes).toEqual(themeOrder)
    expect(allThemes.defaultTheme).toBe('light')
    expect(allThemes.darkTheme).toBe('dark')

    const explicitThemes = getDaisyUiThemeConfig(
      '@plugin "daisyui" { themes: cupcake --default, dark --prefersdark, custom; }',
    )
    expect(explicitThemes.themes).toEqual(['dark', 'cupcake'])
    expect(explicitThemes.defaultTheme).toBe('cupcake')
    expect(explicitThemes.darkTheme).toBe('dark')
  })

  it('persists enabled themes and rejects a theme that is not configured', () => {
    const theme = availableThemes[0]!
    const unavailableTheme = 'not-a-theme' as unknown as Parameters<typeof selectTheme>[0]

    selectTheme(theme)
    expect(document.documentElement.dataset.theme).toBe(theme)
    expect(window.localStorage.getItem('endkind:theme')).toBe(theme)

    selectTheme(unavailableTheme)
    expect(document.documentElement.dataset.theme).toBe(theme)
    expect(window.localStorage.getItem('endkind:theme')).toBe(theme)

    selectTheme('system')
    expect(document.documentElement.hasAttribute('data-theme')).toBe(false)
    expect(window.localStorage.getItem('endkind:theme')).toBeNull()
  })
})
