import type { RouteLocationRaw, Router } from 'vue-router'

export function resolveNavigationTarget(router: Router, target: RouteLocationRaw) {
  try {
    return router.resolve(target)
  } catch {
    return undefined
  }
}

export function matchesNavigationPath(router: Router, target: RouteLocationRaw, path: string) {
  return resolveNavigationTarget(router, target)?.path === path
}
