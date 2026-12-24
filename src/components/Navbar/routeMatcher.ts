import type { RouteLocationRaw, Router } from 'vue-router'

export function resolveNavigationTarget(router: Router, target: RouteLocationRaw) {
  try {
    const resolved = router.resolve(target)
    return resolved.matched.length > 0 ? resolved : undefined
  } catch {
    return undefined
  }
}

export function matchesNavigationPath(router: Router, target: RouteLocationRaw, path: string) {
  return resolveNavigationTarget(router, target)?.path === path
}
