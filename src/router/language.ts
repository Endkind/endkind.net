import type { RouteLocationRaw, Router } from 'vue-router'
import { getLanguageBySlug, type AvailableLanguage } from '@config/language'

export function getLanguageFromPath(path: string): AvailableLanguage | undefined {
  const firstSegment = path.match(/^\/([^/]+)(?:\/|$)/u)?.[1]
  return getLanguageBySlug(firstSegment)
}

export function stripLanguagePrefixes(path: string): string {
  let remainingPath = path.startsWith('/') ? path : `/${path}`

  while (true) {
    const match = remainingPath.match(/^\/([^/]+)(\/.*)?$/u)
    if (!match || !getLanguageBySlug(match[1])) {
      return remainingPath || '/'
    }

    remainingPath = match[2] || '/'
  }
}

export function withLanguagePrefix(path: string, language: AvailableLanguage): string {
  const unprefixedPath = stripLanguagePrefixes(path)
  return `/${language.slug}${unprefixedPath === '/' ? '/' : unprefixedPath}`
}

export function localizedRouteTarget(
  router: Router,
  target: RouteLocationRaw,
  language: AvailableLanguage,
): RouteLocationRaw {
  let resolved: ReturnType<Router['resolve']>
  try {
    resolved = router.resolve(target)
  } catch {
    return target
  }

  const localizedTarget: RouteLocationRaw = {
    path: withLanguagePrefix(resolved.path, language),
    query: resolved.query,
    hash: resolved.hash,
  }
  try {
    return router.resolve(localizedTarget).matched.length > 0
      ? localizedTarget
      : { path: resolved.path, query: resolved.query, hash: resolved.hash }
  } catch {
    return { path: resolved.path, query: resolved.query, hash: resolved.hash }
  }
}
