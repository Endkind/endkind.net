import { defineComponent } from 'vue'
import { createI18n } from 'vue-i18n'
import { flushPromises, mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter, type RouteRecordRaw } from 'vue-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { searchConfig } from '@config/search'
import { getLanguageBySlug } from '@config/language'
import SearchResultIcon from '@components/Search/SearchResultIcon.vue'
import SearchDialog from '@components/Search/SearchDialog.vue'
import SearchHighlightedText from '@components/Search/SearchHighlightedText.vue'
import router from '../router'
import { localizedRouteTarget } from '@/router/language'
import {
  findSearchResults,
  getDisplayName,
  getSearchablePages,
  getSuggestionGroups,
  type SearchablePage,
} from '@/search'
import { fetchPopularPageNames } from '@/search/popular'
import {
  loadSearchSettings,
  resetSearchSettings,
  saveSearchSettings,
  setSearchFieldEnabled,
} from '@/search/settings'
import { readVisitCounts, recordPageVisit } from '@/search/visits'
import type { SearchSettings } from '@/types/search'

const Page = defineComponent({ render: () => null })
const fixtureTranslations: Record<string, string> = {
  'fixture.guideTitle': 'Guide to Setup',
  'fixture.otherTitle': 'Other title',
  'fixture.installation': 'Installation',
  'fixture.advanced': 'Advanced options',
  'example.foo.title': 'Foo Example',
}

function translateFixture(key: string) {
  return fixtureTranslations[key] ?? key
}

function createSettings(overrides: Partial<SearchSettings> = {}): SearchSettings {
  return {
    display: { ...searchConfig.defaults.display, ...overrides.display },
    searchIn: { ...searchConfig.defaults.searchIn, ...overrides.searchIn },
  }
}

function createFixtureRouter() {
  const languagePrefix = '/:language(de-de|en-us)?'
  const routes: RouteRecordRaw[] = [
    {
      path: `${languagePrefix}/guide`,
      name: 'Guide',
      component: Page,
      alias: `${languagePrefix}/guide-copy`,
      meta: {
        titleKey: 'fixture.guideTitle',
        tags: ['docs', 'minecraft'],
        sections: [
          { id: 'installation', titleKey: 'fixture.installation' },
          { id: 'advanced', titleKey: 'fixture.advanced' },
        ],
      },
    },
    { path: '/untitled', name: 'Name only route', component: Page },
    {
      path: '/hidden',
      name: 'Hidden route',
      component: Page,
      meta: { searchable: false, sections: [{ id: 'private', titleKey: 'fixture.private' }] },
    },
    { path: '/redirect', name: 'Redirect route', redirect: '/guide' },
    { path: '/required/:id', name: 'Required route', component: Page },
    { path: '/:pathMatch(.*)*', name: 'Catch all', component: Page },
    {
      path: '/localized-guide',
      name: 'Localized guide',
      component: Page,
      meta: { titleKey: 'fixture.otherTitle' },
    },
  ]
  return createRouter({
    history: createMemoryHistory(),
    routes,
    scrollBehavior(to) {
      return to.hash ? { el: to.hash, behavior: 'smooth' } : undefined
    },
  })
}

function createPages(count: number, disabled: string[] = []): SearchablePage[] {
  return Array.from({ length: count }, (_, index) => {
    const name = `Page ${String.fromCharCode(65 + index)}`
    return {
      name,
      path: `/page-${index}`,
      tags: [],
      sections: [],
      trackVisits: !disabled.includes(name),
    }
  })
}

function fetchResponse(response: Partial<Response>): typeof fetch {
  return vi.fn<() => Promise<Response>>(async () => response as Response) as unknown as typeof fetch
}

afterEach(() => {
  window.localStorage.clear()
  document.getElementById('installation')?.remove()
  document.getElementById('section')?.remove()
  vi.restoreAllMocks()
  vi.useRealTimers()
})

describe('local page search', () => {
  const pages = getSearchablePages(router, (key) => key)

  it('finds Docker overview before images and supports multi-field Minecraft searches', () => {
    const settings = createSettings()
    const dockerResults = findSearchResults(pages, '  docker  ', settings, 'en-US', (key) => key)
    expect(dockerResults[0]?.page.name).toBe('Docker')
    expect(pages.find(({ name }) => name === 'Docker')?.icon).toEqual({
      simpleIcon: 'docker',
      color: 'brand',
    })
    expect(pages.some(({ name }) => name === 'index')).toBe(true)
    expect(getSuggestionGroups(pages, { index: 10 }, [], settings, 'en-US', 5)).toEqual([])
    expect(findSearchResults(pages, 'index', settings, 'en-US', (key) => key)[0]?.page.name).toBe(
      'index',
    )

    expect(
      findSearchResults(pages, 'minecraft', settings, 'en-US', (key) => key).map(
        ({ page }) => page.name,
      ),
    ).toEqual(['Docker - Folia', 'Docker - PaperMC', 'Docker - Velocity', 'Docker - Waterfall'])
    expect(
      findSearchResults(pages, 'minecraft proxy', settings, 'en-US', (key) => key).map(
        ({ page }) => page.name,
      ),
    ).toEqual(['Docker - Velocity', 'Docker - Waterfall'])
  })

  it('keeps search fields independent from display settings and never searches paths', () => {
    const fixtureRouter = createFixtureRouter()
    const fixturePages = getSearchablePages(fixtureRouter, translateFixture)
    const titleOnly = createSettings({
      searchIn: { title: true, tags: false, sections: false, name: false },
    })

    expect(fixturePages.map(({ name }) => name)).toContain('Guide')
    expect(fixturePages.map(({ name }) => name)).toContain('Name only route')
    expect(fixturePages.map(({ name }) => name)).not.toContain('Hidden route')
    expect(fixturePages.map(({ name }) => name)).not.toContain('Redirect route')
    expect(fixturePages.map(({ name }) => name)).not.toContain('Required route')
    expect(fixturePages.map(({ name }) => name)).not.toContain('Catch all')
    expect(fixturePages.map(({ name }) => name)).toContain('Localized guide')
    expect(fixturePages.filter(({ name }) => name === 'Guide')).toHaveLength(1)
    expect(
      getSearchablePages(fixtureRouter, (key) =>
        key === 'fixture.guideTitle' ? 'Einrichtungsanleitung' : translateFixture(key),
      ).find(({ name }) => name === 'Guide')?.title,
    ).toBe('Einrichtungsanleitung')
    expect(
      getSearchablePages(router, translateFixture).find(({ name }) => name === 'Example - Foo')
        ?.title,
    ).toBe('Foo Example')

    const guide = fixturePages.find(({ name }) => name === 'Guide')!
    expect(getDisplayName(guide, createSettings())).toBe('Guide to Setup')
    expect(
      getDisplayName(
        guide,
        createSettings({ display: { preferTitle: false, path: true, tags: false } }),
      ),
    ).toBe('Guide')
    expect(
      findSearchResults(
        fixturePages,
        'guide to setup',
        createSettings({ display: { preferTitle: false, path: true, tags: false } }),
        'en-US',
        (key) => key,
      )[0]?.displayName,
    ).toBe('Guide')
    const untitled = fixturePages.find(({ name }) => name === 'Name only route')!
    expect(getDisplayName(untitled, createSettings())).toBe('Name only route')
    expect(findSearchResults(fixturePages, 'name only', titleOnly, 'en-US', (key) => key)).toEqual(
      [],
    )
    expect(
      findSearchResults(fixturePages, 'guide to setup', titleOnly, 'en-US', (key) => key),
    ).toHaveLength(1)

    const nameOnly = createSettings({
      searchIn: { title: false, tags: false, sections: false, name: true },
    })
    expect(
      findSearchResults(fixturePages, 'name only', nameOnly, 'en-US', (key) => key),
    ).toHaveLength(1)

    const pathOnlySettings = createSettings({
      searchIn: { title: false, tags: false, sections: false, name: true },
    })
    expect(
      findSearchResults(fixturePages, 'untitled', pathOnlySettings, 'en-US', (key) => key),
    ).toEqual([])
    expect(
      findSearchResults(fixturePages, 'minecraft', createSettings(), 'en-US', (key) => key),
    ).toHaveLength(1)
    expect(
      findSearchResults(
        fixturePages,
        'minecraft',
        createSettings({ display: { preferTitle: true, path: true, tags: false } }),
        'en-US',
        (key) => key,
      ),
    ).toHaveLength(1)
    const mixedAndTagOnlyResults = findSearchResults(
      [
        ...fixturePages,
        {
          name: 'Archive',
          path: '/guide/docs',
          tags: ['guide', 'docs'],
          sections: [],
          trackVisits: true,
        },
      ],
      'guide docs',
      createSettings(),
      'en-US',
      (key) => key,
    )
    expect(mixedAndTagOnlyResults.map(({ page }) => page.name)).toEqual(['Guide', 'Archive'])
    expect(
      findSearchResults(
        fixturePages,
        'minecraft',
        createSettings({ searchIn: { title: true, tags: false, sections: true, name: true } }),
        'en-US',
        (key) => key,
      ),
    ).toEqual([])
    expect(
      findSearchResults(
        pages,
        'minecraft',
        createSettings({ display: { preferTitle: true, path: false, tags: false } }),
        'en-US',
        (key) => key,
      ),
    ).toHaveLength(4)
  })

  it('returns explicit translated sections without making page context create section hits', async () => {
    const fixtureRouter = createFixtureRouter()
    const fixturePages = getSearchablePages(fixtureRouter, translateFixture)
    const translate = translateFixture
    const settings = createSettings()

    const sectionResults = findSearchResults(
      fixturePages,
      'installation',
      settings,
      'en-US',
      translate,
    )
    expect(sectionResults).toHaveLength(1)
    expect(sectionResults[0]?.sectionTitle).toBe('Installation')
    expect(
      findSearchResults(fixturePages, 'docs', settings, 'en-US', translate).filter(
        ({ section }) => section,
      ),
    ).toEqual([])
    expect(
      findSearchResults(fixturePages, 'minecraft installation', settings, 'en-US', translate).map(
        ({ sectionTitle }) => sectionTitle,
      ),
    ).toEqual(['Installation'])
    expect(
      findSearchResults(
        fixturePages,
        'installation',
        createSettings({ searchIn: { title: true, tags: true, sections: false, name: true } }),
        'en-US',
        translate,
      ),
    ).toEqual([])

    const language = getLanguageBySlug('de-de')!
    const target = localizedRouteTarget(
      fixtureRouter,
      { name: 'Guide', hash: `#${sectionResults[0]?.section?.id}` },
      language,
    )
    const sectionElement = document.createElement('div')
    sectionElement.id = 'installation'
    document.body.append(sectionElement)
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    expect(document.querySelector('#installation')).toBe(sectionElement)
    await fixtureRouter.push(target)
    expect(fixtureRouter.currentRoute.value.fullPath).toBe('/de-de/guide#installation')
    expect(
      fixtureRouter.options.scrollBehavior?.(
        fixtureRouter.currentRoute.value,
        fixtureRouter.currentRoute.value,
        null,
      ),
    ).toEqual({ el: '#installation', behavior: 'smooth' })
  })

  it('limits each suggestion group, prioritizes personal pages, and removes duplicates', () => {
    const suggestionPages = createPages(8, ['Page H'])
    const groups = getSuggestionGroups(
      suggestionPages,
      { 'Page A': 3, 'Page B': 3, 'Page H': 100, 'Removed route': 50 },
      ['Page A', 'Page B', 'Page C', 'Page D', 'Page E', 'Page F', 'Page G', 'Page H'],
      createSettings(),
      'en-US',
      searchConfig.suggestionsPerSection,
    )

    expect(groups.map(({ id }) => id)).toEqual(['personal', 'popular'])
    expect(groups[0]?.pages.map(({ name }) => name)).toEqual(['Page A', 'Page B'])
    expect(groups[1]?.pages.map(({ name }) => name)).toEqual([
      'Page C',
      'Page D',
      'Page E',
      'Page F',
      'Page G',
    ])
    expect(groups[1]?.pages).toHaveLength(searchConfig.suggestionsPerSection)
    const personalOnly = getSuggestionGroups(
      suggestionPages,
      { 'Page A': 6, 'Page B': 5, 'Page C': 4, 'Page D': 3, 'Page E': 2, 'Page F': 1 },
      [],
      createSettings(),
      'en-US',
      searchConfig.suggestionsPerSection,
    )
    expect(personalOnly).toHaveLength(1)
    expect(personalOnly[0]?.pages).toHaveLength(searchConfig.suggestionsPerSection)
    expect(
      getSuggestionGroups(suggestionPages, {}, ['Page H'], createSettings(), 'en-US', 5),
    ).toEqual([{ id: 'popular', pages: [suggestionPages[7]] }])
    expect(getSuggestionGroups([], {}, [], createSettings(), 'en-US', 5)).toEqual([])
  })
})

describe('search settings and visit storage', () => {
  it('stores only changes from defaults and can restore defaults after reload', () => {
    const settings = loadSearchSettings()
    settings.display.path = false
    settings.searchIn.tags = false
    saveSearchSettings(settings)

    expect(JSON.parse(window.localStorage.getItem('endkind:search:settings') ?? '{}')).toEqual({
      display: { path: false },
      searchIn: { tags: false },
    })
    expect(loadSearchSettings()).toEqual(settings)
    resetSearchSettings()
    expect(window.localStorage.getItem('endkind:search:settings')).toBeNull()
    expect(loadSearchSettings()).toEqual(createSettings())
  })

  it('does not allow every active search field to be disabled', () => {
    const settings = createSettings({
      searchIn: { title: false, tags: false, sections: false, name: true },
    })
    expect(setSearchFieldEnabled(settings, 'name', false)).toBe(false)
    expect(settings.searchIn.name).toBe(true)
    expect(setSearchFieldEnabled(settings, 'title', true)).toBe(true)
    expect(setSearchFieldEnabled(settings, 'name', false)).toBe(true)
    expect(settings.searchIn).toEqual({ title: true, tags: false, sections: false, name: false })
  })

  it('ignores malformed storage and counts valid named visits only', () => {
    window.localStorage.setItem('endkind:search:settings', '{invalid')
    expect(loadSearchSettings()).toEqual(createSettings())
    window.localStorage.setItem(
      'endkind:search:visits',
      JSON.stringify({ Docker: 2, negative: -1, decimal: 1.5, invalid: '4' }),
    )
    expect(readVisitCounts()).toEqual({ Docker: 2 })
    recordPageVisit('Docker')
    recordPageVisit('Docker')
    expect(readVisitCounts()).toEqual({ Docker: 4 })
    expect(loadSearchSettings(null)).toEqual(createSettings())
  })

  it('counts page visits once while ignoring a language, query, or hash change', async () => {
    expect(router.resolve({ name: 'index' }).meta.trackVisits).toBe(false)
    const sectionElement = document.createElement('div')
    sectionElement.id = 'section'
    document.body.append(sectionElement)
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    await router.push('/')
    await router.push('/docker')
    expect(readVisitCounts().Docker).toBe(1)
    await router.push('/de-de/docker?version=1#section')
    await router.push('/en-us/docker')
    expect(readVisitCounts().Docker).toBe(1)
  })
})

describe('public popular-page API', () => {
  it('returns the ranked route names for a valid JSON array', async () => {
    const fetcher = fetchResponse({ ok: true, json: async () => ['Docker', 'Docker - Folia'] })
    expect(await fetchPopularPageNames(fetcher)).toEqual(['Docker', 'Docker - Folia'])
    expect(fetcher).toHaveBeenCalledWith(
      '/api/search/popular',
      expect.objectContaining({ method: 'GET' }),
    )
  })

  it('returns no suggestions for failed, empty, malformed, HTML, and timed-out responses', async () => {
    expect(await fetchPopularPageNames(fetchResponse({ ok: false }))).toEqual([])
    expect(await fetchPopularPageNames(fetchResponse({ ok: true, json: async () => [] }))).toEqual(
      [],
    )
    expect(
      await fetchPopularPageNames(fetchResponse({ ok: true, json: async () => ['Docker', 3] })),
    ).toEqual([])
    expect(
      await fetchPopularPageNames(
        fetchResponse({
          ok: true,
          json: async () => {
            throw new SyntaxError('HTML response')
          },
        }),
      ),
    ).toEqual([])
    const offlineFetcher: typeof fetch = async () => {
      throw new Error('offline')
    }
    expect(await fetchPopularPageNames(offlineFetcher, '/api/search/popular', 1)).toEqual([])

    vi.useFakeTimers()
    const timedOutFetcher: typeof fetch = (_url, init) =>
      new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => reject(new Error('aborted')))
      })
    const timedOutRequest = fetchPopularPageNames(timedOutFetcher, '/api/search/popular', 10)
    await vi.advanceTimersByTimeAsync(10)
    expect(await timedOutRequest).toEqual([])
  })
})

describe('search result icons', () => {
  it('uses the brand color from Simple Icons and falls back from broken images', async () => {
    const dockerIcon = mount(SearchResultIcon, {
      props: { icon: { simpleIcon: 'docker', color: 'brand' } },
    })
    await flushPromises()
    expect(dockerIcon.find('svg').attributes('fill')).toBe('#6172FF')
    dockerIcon.unmount()

    const imageIcon = mount(SearchResultIcon, {
      props: { icon: { image: '/invalid-icon.svg' }, favicon: '/favicon.svg' },
    })
    expect(imageIcon.find('img').attributes('src')).toBe('/invalid-icon.svg')
    await imageIcon.find('img').trigger('error')
    expect(imageIcon.find('img').attributes('src')).toBe('/favicon.svg')
    await imageIcon.find('img').trigger('error')
    expect(imageIcon.find('img').exists()).toBe(false)
    expect(imageIcon.find('svg').exists()).toBe(true)
  })
})

describe('search accessibility', () => {
  it('highlights matches regardless of diacritics', () => {
    const testI18n = createI18n({ legacy: false, locale: 'en-US', messages: { 'en-US': {} } })
    const wrapper = mount(SearchHighlightedText, {
      props: { text: 'Café noir', query: 'cafe', active: true },
      global: { plugins: [testI18n] },
    })

    expect(
      wrapper
        .findAll('span')
        .some((span) => span.text() === 'Café' && span.classes().includes('underline')),
    ).toBe(true)
    wrapper.unmount()
  })

  it('keeps focus in the dialog and exposes its active result', async () => {
    const testRouter = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: '/sample', name: 'Sample page', component: Page }],
    })
    await testRouter.push('/sample')
    const messages = {
      'en-US': {
        search: {
          dialogLabel: 'Page search',
          placeholder: 'Search pages',
          resultCount: '0 results | 1 result | {count} results',
          results: 'Search results',
          settings: 'Search settings',
          close: 'Close search',
          personal: 'Personal',
          popular: 'Popular',
          noResults: 'No results',
        },
      },
    }
    const testI18n = createI18n({ legacy: false, locale: 'en-US', messages })
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: false } as Response)
    const wrapper = mount(SearchDialog, {
      props: { open: false },
      global: { plugins: [testRouter, testI18n] },
      attachTo: document.body,
    })
    await wrapper.setProps({ open: true })
    await flushPromises()

    const dialog = wrapper.get('[role="dialog"]')
    const input = wrapper.get('input')
    expect(dialog.attributes('aria-label')).toBe('Page search')
    expect(document.activeElement).toBe(input.element)

    await input.trigger('keydown', { key: 'Tab', shiftKey: true })
    expect(document.activeElement).toBe(wrapper.get('button[aria-label="Close search"]').element)
    await wrapper.get('button[aria-label="Close search"]').trigger('keydown', { key: 'Tab' })
    expect(document.activeElement).toBe(input.element)

    await input.setValue('Sample')
    await flushPromises()
    expect(input.attributes('aria-controls')).toBe('search-results-listbox')
    const activeOptionId = input.attributes('aria-activedescendant')
    expect(activeOptionId).toBe('search-results-listbox-option-0')
    expect(wrapper.get(`#${activeOptionId}`).attributes('aria-selected')).toBe('true')

    wrapper.unmount()
  })
})
