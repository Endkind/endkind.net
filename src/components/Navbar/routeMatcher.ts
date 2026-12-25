import type { RouteLocationRaw, Router } from 'vue-router'
import { stripLanguagePrefixes } from '@/router/language'

export function resolveNavigationTarget(router: Router, target: RouteLocationRaw) {
  try {
    const resolved = router.resolve(target)
    return resolved.matched.length > 0 ? resolved : undefined
  } catch {
    return undefined
  }
}

export function matchesNavigationPath(router: Router, target: RouteLocationRaw, path: string) {
  const targetPath = resolveNavigationTarget(router, target)?.path
  return (
    targetPath !== undefined && stripLanguagePrefixes(targetPath) === stripLanguagePrefixes(path)
  )
}
