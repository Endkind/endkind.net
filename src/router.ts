import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { availableLanguages, getPreferredLanguage } from '@config/language'
import { defaultSiteFavicon, defaultSiteName } from '@config/site'
import { loadLanguagePair, setActiveLanguage } from './i18n'
import { getLanguageFromPath, withLanguagePrefix } from './router/language'

const routeModules = import.meta.glob<{
  default: RouteRecordRaw | RouteRecordRaw[]
}>('./router/**/*.router.ts', { eager: true })

const languagePattern = availableLanguages.map(({ slug }) => slug).join('|')
const routes = Object.values(routeModules)
  .flatMap(({ default: route }) => (Array.isArray(route) ? route : [route]))
  .map((route) => ({
    ...route,
    path:
      route.path === '/'
        ? `/:language(${languagePattern})?/`
        : `/:language(${languagePattern})?${route.path}`,
  }))

function getFaviconLink() {
  const existingLink = document.querySelector<HTMLLinkElement>('link[rel~="icon"]')
  if (existingLink) {
    return existingLink
  }

  const link = document.createElement('link')
  link.rel = 'icon'
  document.head.append(link)
  return link
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

router.beforeEach(async (to) => {
  const urlLanguage = getLanguageFromPath(to.path)
  const currentLanguage = router.currentRoute.value.matched.length
    ? getLanguageFromPath(router.currentRoute.value.path)
    : undefined

  if (!urlLanguage) {
    const language =
      currentLanguage ??
      getPreferredLanguage(window.location.hostname, navigator.languages ?? [navigator.language])
    return {
      path: withLanguagePrefix(to.path, language),
      query: to.query,
      hash: to.hash,
      replace: true,
    }
  }

  const canonicalPath = withLanguagePrefix(to.path, urlLanguage)
  if (canonicalPath !== to.path) {
    return { path: canonicalPath, query: to.query, hash: to.hash, replace: true }
  }

  await loadLanguagePair(urlLanguage)
})

router.afterEach((to, _from, failure) => {
  if (failure) {
    return
  }

  const language = getLanguageFromPath(to.path)
  if (language) {
    setActiveLanguage(language)
  }

  document.title = typeof to.meta.title === 'string' ? to.meta.title : defaultSiteName
  getFaviconLink().setAttribute(
    'href',
    typeof to.meta.favicon === 'string' ? to.meta.favicon : defaultSiteFavicon,
  )
})

export default router
