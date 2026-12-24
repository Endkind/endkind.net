import { afterEach, describe, expect, it } from 'vitest'
import router from '../router'

const initialTitle = document.title
const initialFavicon =
  document.querySelector<HTMLLinkElement>('link[rel~="icon"]')?.getAttribute('href') ?? null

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
  it('sets the route title once so page content can override it', async () => {
    router.addRoute({
      path: '/title-test',
      name: 'title-test',
      component: { render: () => null },
      meta: { title: 'Test' },
    })

    await router.push('/title-test')

    expect(document.title).toBe('Test')

    document.title = 'Page title'
    await Promise.resolve()

    expect(document.title).toBe('Page title')
  })

  it('restores the default title when the next route has no title', async () => {
    router.addRoute({
      path: '/untitled-test',
      name: 'untitled-test',
      component: { render: () => null },
    })

    await router.push('/')
    await router.push('/untitled-test')

    expect(document.title).toBe(initialTitle)
  })

  it('sets the route favicon once so page content can override it, then restores the default', async () => {
    router.addRoute({
      path: '/favicon-test',
      name: 'favicon-test',
      component: { render: () => null },
      meta: { favicon: '/custom-favicon.ico' },
    })
    router.addRoute({
      path: '/untitled-test',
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
    ).toBe(initialFavicon)
  })

  it('uses the public favicon URL on the PaperMC route', async () => {
    await router.push('/docker/papermc')

    expect(document.querySelector<HTMLLinkElement>('link[rel~="icon"]')?.getAttribute('href')).toBe(
      '/favicon/docker/papermc.svg',
    )
  })
})
