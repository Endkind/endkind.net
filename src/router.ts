import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { availableLanguages, getPreferredLanguage } from '@config/language'
import { defaultSiteFavicon, defaultSiteName } from '@config/site'
import { i18n, loadLanguagePair, setActiveLanguage } from './i18n'
import { getLanguageFromPath, stripLanguagePrefixes, withLanguagePrefix } from './router/language'
import { recordPageVisit } from './search/visits'

type RouteModule = {
  default: RouteRecordRaw | RouteRecordRaw[]
}

const languagePattern = availableLanguages.map(({ slug }) => slug).join('|')
const languagePrefix = `/:language(${languagePattern})?`

interface RouteModuleEntry {
  file: string
  directory: string
  routes: RouteRecordRaw[]
}

interface RouteGroup {
  directory: string
  indexFile: string
  route: RouteRecordRaw
  parent?: RouteGroup
}

function getDirectory(file: string) {
  return file.slice(0, file.lastIndexOf('/'))
}

function getFileName(file: string) {
  return file.slice(file.lastIndexOf('/') + 1)
}

function getRelativePath(path: string) {
  return path.replace(/^\/+/, '')
}

function addLanguagePrefix(route: RouteRecordRaw): RouteRecordRaw {
  return {
    ...route,
    path: route.path === '/' ? `${languagePrefix}/` : `${languagePrefix}${route.path}`,
  }
}

export function buildRoutes(routeModules: Record<string, RouteModule>): RouteRecordRaw[] {
  const entries: RouteModuleEntry[] = Object.entries(routeModules).map(([file, module]) => ({
    file,
    directory: getDirectory(file),
    routes: Array.isArray(module.default) ? module.default : [module.default],
  }))
  const groups = new Map<string, RouteGroup>()

  for (const entry of entries) {
    const indexRoute = entry.routes[0]
    if (
      getFileName(entry.file) === 'index.router.ts' &&
      entry.directory !== './router' &&
      entry.routes.length === 1 &&
      indexRoute &&
      indexRoute.path !== '/'
    ) {
      groups.set(entry.directory, {
        directory: entry.directory,
        indexFile: entry.file,
        route: indexRoute,
      })
    }
  }

  for (const group of groups.values()) {
    let parentDirectory = group.directory
    while (parentDirectory !== './router') {
      parentDirectory = getDirectory(parentDirectory)
      const parent = groups.get(parentDirectory)
      if (parent) {
        group.parent = parent
        break
      }
    }
  }

  const groupsByIndexFile = new Map([...groups.values()].map((group) => [group.indexFile, group]))
  const groupedFiles = new Set<string>()
  for (const group of groups.values()) {
    groupedFiles.add(group.indexFile)
    for (const entry of entries) {
      if (entry.directory === group.directory && entry.file !== group.indexFile) {
        groupedFiles.add(entry.file)
      }
    }
  }

  function createGroupRoute(group: RouteGroup, isRoot: boolean): RouteRecordRaw {
    const children: RouteRecordRaw[] = [
      { ...group.route, path: '' },
      ...entries
        .filter((entry) => entry.directory === group.directory && entry.file !== group.indexFile)
        .flatMap((entry) => entry.routes)
        .map((route) => ({ ...route, path: getRelativePath(route.path) })),
      ...[...groups.values()]
        .filter((nestedGroup) => nestedGroup.parent === group)
        .map((nestedGroup) => createGroupRoute(nestedGroup, false)),
    ]

    return {
      path: isRoot
        ? `${languagePrefix}/${getRelativePath(group.route.path)}`
        : getRelativePath(group.route.path),
      children,
    }
  }

  const routes: RouteRecordRaw[] = []
  for (const entry of entries) {
    const group = groupsByIndexFile.get(entry.file)
    if (group) {
      if (!group.parent) {
        routes.push(createGroupRoute(group, true))
      }
      continue
    }

    if (groupedFiles.has(entry.file)) {
      continue
    }

    routes.push(...entry.routes.map(addLanguagePrefix))
  }

  return routes
}

const routeModules = import.meta.glob<RouteModule>('./router/**/*.router.ts', { eager: true })
const routes = buildRoutes(routeModules)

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
  scrollBehavior(to, from) {
    if (!to.hash) {
      return undefined
    }

    const toLanguage = getLanguageFromPath(to.path)
    const fromLanguage = getLanguageFromPath(from.path)
    if (
      to.hash === from.hash &&
      toLanguage &&
      fromLanguage &&
      toLanguage.slug !== fromLanguage.slug &&
      stripLanguagePrefixes(to.path) === stripLanguagePrefixes(from.path)
    ) {
      return false
    }

    try {
      const element = document.getElementById(decodeURIComponent(to.hash.slice(1)))
      return element ? { el: element, behavior: 'smooth' } : undefined
    } catch {
      return undefined
    }
  },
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

  const page = to.matched[to.matched.length - 1]
  if (
    typeof to.name === 'string' &&
    to.name !== _from.name &&
    page?.components?.default &&
    page.meta.trackVisits !== false &&
    !/(?:\(\.\*\)|\(\.\+\)|:pathMatch)/u.test(page.path)
  ) {
    recordPageVisit(to.name)
  }

  const language = getLanguageFromPath(to.path)
  if (language) {
    setActiveLanguage(language)
  }

  const title = to.meta.titleKey ? i18n.global.t(to.meta.titleKey) : undefined
  document.title = title || defaultSiteName
  getFaviconLink().setAttribute(
    'href',
    typeof to.meta.favicon === 'string' ? to.meta.favicon : defaultSiteFavicon,
  )
})

export default router
