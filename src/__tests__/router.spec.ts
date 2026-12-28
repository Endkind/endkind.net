import { afterEach, describe, expect, it } from 'vitest'
import { createMemoryHistory, createRouter, type RouteRecordRaw } from 'vue-router'
import { defaultSiteFavicon, defaultSiteName } from '@config/site'
import router, { buildRoutes } from '../router'

const initialTitle = document.title
const initialFavicon =
  document.querySelector<HTMLLinkElement>('link[rel~="icon"]')?.getAttribute('href') ?? null
const optionalLanguagePath = (path: string) => `/:language(de-de|en-us)?${path}`

afterEach(() => {
  document.title = initialTitle
  if (router.hasRoute('title-test')) {
    router.removeRoute('title-test')
  }
  if (router.hasRoute('favicon-test')) {
    router.removeRoute('favicon-test')
  }
  if (router.hasRoute('untitled-test')) {
    router.removeRoute('untitled-test')
  }

  const faviconLink = document.querySelector<HTMLLinkElement>('link[rel~="icon"]')
  if (initialFavicon === null) {
    faviconLink?.remove()
  } else {
    faviconLink?.setAttribute('href', initialFavicon)
  }
})

describe('router', () => {
  it('registers every existing page once using the .router.ts convention', () => {
    const destinations = [
      { name: 'index', path: '/' },
      { name: 'Docker', path: '/docker' },
      { name: 'Licenses', path: '/licenses' },
      { name: 'Docker - PaperMC', path: '/docker/papermc' },
      { name: 'Docker - Folia', path: '/docker/folia' },
      { name: 'Docker - Waterfall', path: '/docker/waterfall' },
      { name: 'Docker - Velocity', path: '/docker/velocity' },
    ]

    for (const destination of destinations) {
      expect(router.hasRoute(destination.name)).toBe(true)
      expect(router.resolve({ name: destination.name }).path).toBe(destination.path)
      expect(router.getRoutes().filter((route) => route.name === destination.name)).toHaveLength(1)
    }
  })

  it('creates a componentless group route for grouped pages', () => {
    const matched = router.resolve('/de-de/docker/folia').matched

    expect(matched).toHaveLength(2)
    expect(matched[0]?.name).toBeUndefined()
    expect(matched[0]?.components).toBeUndefined()
    expect(matched[0]?.meta).toEqual({})
    expect(matched[1]?.name).toBe('Docker - Folia')
  })

  it('resolves each Docker page directly in both supported languages', () => {
    const destinations = [
      { name: 'Docker', path: '/docker' },
      { name: 'Docker - PaperMC', path: '/docker/papermc' },
      { name: 'Docker - Folia', path: '/docker/folia' },
      { name: 'Docker - Waterfall', path: '/docker/waterfall' },
      { name: 'Docker - Velocity', path: '/docker/velocity' },
    ]

    for (const language of ['de-de', 'en-us']) {
      for (const destination of destinations) {
        const resolved = router.resolve(`/${language}${destination.path}`)
        const page = resolved.matched[resolved.matched.length - 1]

        expect(resolved.name).toBe(destination.name)
        expect(page?.name).toBe(destination.name)
        expect(page?.components?.default).toBeDefined()
      }
    }
  })

  it('resolves the license overview and exact underscore slug directly', () => {
    expect(router.resolve('/licenses').name).toBe('Licenses')

    for (const language of ['de-de', 'en-us']) {
      const resolved = router.resolve(`/${language}/licenses/tailwindcss_vite`)

      expect(resolved.name).toBe('License details')
      expect(resolved.params.slug).toBe('tailwindcss_vite')
      expect(resolved.matched[resolved.matched.length - 1]?.components?.default).toBeDefined()
    }
  })

  it('scrolls to section IDs containing CSS-special characters', () => {
    const id = 'section:one.with[brackets]'
    const element = document.createElement('section')
    element.id = id
    document.body.append(element)

    const to = {
      ...router.currentRoute.value,
      hash: `#${encodeURIComponent(id)}`,
    }
    const result = router.options.scrollBehavior?.(to, router.currentRoute.value, null)

    expect(result).toEqual({ el: element, behavior: 'smooth' })

    element.remove()
  })

  it('keeps the current scroll position when changing language on the same section', () => {
    const element = document.createElement('section')
    element.id = 'local-storage'
    document.body.append(element)

    const from = {
      ...router.currentRoute.value,
      path: '/en-us/privacy',
      hash: '#local-storage',
    }
    const to = { ...from, path: '/de-de/privacy' }
    const result = router.options.scrollBehavior?.(to, from, null)

    expect(result).toBe(false)

    element.remove()
  })

  it('builds renamed and nested prefixes while keeping ungrouped paths unchanged', () => {
    const Page = { render: () => null }
    const routes = buildRoutes({
      './router/index.router.ts': {
        default: { path: '/', name: 'index', component: Page },
      },
      './router/containers/index.router.ts': {
        default: {
          path: '/containers',
          name: 'Containers',
          component: Page,
          meta: { tags: ['container'] },
        },
      },
      './router/containers/folia.router.ts': {
        default: { path: 'folia', name: 'Folia', component: Page },
      },
      './router/containers/minecraft/index.router.ts': {
        default: { path: 'minecraft', name: 'Minecraft', component: Page },
      },
      './router/containers/minecraft/server.router.ts': {
        default: { path: 'server', name: 'Server', component: Page },
      },
      './router/legacy/about.router.ts': {
        default: { path: '/about', name: 'About', component: Page },
      },
    })
    const groupedRouter = createRouter({ history: createMemoryHistory(), routes })

    expect(groupedRouter.resolve({ name: 'index' }).path).toBe('/')
    expect(groupedRouter.resolve({ name: 'Containers' }).path).toBe('/containers')
    expect(groupedRouter.resolve({ name: 'Folia' }).path).toBe('/containers/folia')
    expect(groupedRouter.resolve({ name: 'Minecraft' }).path).toBe('/containers/minecraft')
    expect(groupedRouter.resolve({ name: 'Server' }).path).toBe('/containers/minecraft/server')
    expect(groupedRouter.resolve({ name: 'About' }).path).toBe('/about')
    expect(groupedRouter.resolve('/de-de/containers/minecraft/server').name).toBe('Server')
    expect(groupedRouter.resolve('/en-us/containers/folia').name).toBe('Folia')
    expect(groupedRouter.resolve({ name: 'Server' }).matched).toHaveLength(3)
    expect(groupedRouter.getRoutes().filter((route) => route.name === 'Containers')).toHaveLength(1)

    const invalidTagsRoute: RouteRecordRaw = {
      path: '/invalid-tags',
      component: Page,
      meta: {
        // @ts-expect-error Route tags must be an array of strings.
        tags: 'proxy',
      },
    }
    expect(invalidTagsRoute.meta?.tags).toBe('proxy')
  })

  it('stores the expected search tags on each Docker page', () => {
    const tagsByPage = {
      Docker: ['docker', 'container', 'images'],
      'Docker - PaperMC': ['minecraft', 'server', 'docker'],
      'Docker - Folia': ['minecraft', 'server', 'docker'],
      'Docker - Waterfall': ['minecraft', 'proxy', 'docker'],
      'Docker - Velocity': ['minecraft', 'proxy', 'docker'],
    }

    for (const [name, tags] of Object.entries(tagsByPage)) {
      expect(router.resolve({ name }).meta.tags).toEqual(tags)
    }

    const pageNamesForTag = (tag: string) =>
      Object.keys(tagsByPage).filter((name) => router.resolve({ name }).meta.tags?.includes(tag))

    expect(pageNamesForTag('minecraft')).toEqual([
      'Docker - PaperMC',
      'Docker - Folia',
      'Docker - Waterfall',
      'Docker - Velocity',
    ])
    expect(pageNamesForTag('proxy')).toEqual(['Docker - Waterfall', 'Docker - Velocity'])
    expect(pageNamesForTag('server')).toEqual(['Docker - PaperMC', 'Docker - Folia'])
    expect(pageNamesForTag('docker')).toEqual(Object.keys(tagsByPage))
  })

  it('sets the route title once so page content can override it', async () => {
    router.addRoute({
      path: optionalLanguagePath('/title-test'),
      name: 'title-test',
      component: { render: () => null },
      meta: { titleKey: 'docker.folia.title' },
    })

    await router.push('/en-us/title-test')

    expect(document.title).toBe('Folia Versions Overview')
    await router.push('/de-de/title-test')
    expect(document.title).toBe('Folia-Versionsübersicht')

    document.title = 'Page title'
    await Promise.resolve()

    expect(document.title).toBe('Page title')
  })

  it('restores the default title when the next route has no title', async () => {
    router.addRoute({
      path: optionalLanguagePath('/untitled-test'),
      name: 'untitled-test',
      component: { render: () => null },
    })

    await router.push('/')
    await router.push('/untitled-test')

    expect(document.title).toBe(defaultSiteName)
    expect(router.currentRoute.value.meta.tags ?? []).toEqual([])
  })

  it('sets the route favicon once so page content can override it, then restores the default', async () => {
    router.addRoute({
      path: optionalLanguagePath('/favicon-test'),
      name: 'favicon-test',
      component: { render: () => null },
      meta: { favicon: '/custom-favicon.ico' },
    })
    router.addRoute({
      path: optionalLanguagePath('/untitled-test'),
      name: 'untitled-test',
      component: { render: () => null },
    })

    await router.push('/favicon-test')

    const faviconLink = document.querySelector<HTMLLinkElement>('link[rel~="icon"]')
    expect(faviconLink?.getAttribute('href')).toBe('/custom-favicon.ico')

    faviconLink?.setAttribute('href', '/page-favicon.ico')
    await Promise.resolve()

    expect(faviconLink?.getAttribute('href')).toBe('/page-favicon.ico')

    await router.push('/untitled-test')

    expect(
      document.querySelector<HTMLLinkElement>('link[rel~="icon"]')?.getAttribute('href') ?? null,
    ).toBe(defaultSiteFavicon)
  })

  it('uses the centralized title and favicon defaults on routes without metadata', async () => {
    router.addRoute({
      path: optionalLanguagePath('/untitled-test'),
      name: 'untitled-test',
      component: { render: () => null },
    })

    await router.push('/untitled-test')

    expect(document.title).toBe(defaultSiteName)
    expect(document.querySelector<HTMLLinkElement>('link[rel~="icon"]')?.getAttribute('href')).toBe(
      defaultSiteFavicon,
    )
  })

  it('uses the public favicon URL on the PaperMC route', async () => {
    await router.push('/docker/papermc')

    expect(document.querySelector<HTMLLinkElement>('link[rel~="icon"]')?.getAttribute('href')).toBe(
      '/img/docker/papermc.svg',
    )
  })
})
