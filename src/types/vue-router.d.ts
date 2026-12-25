import 'vue-router'
import type { NavigationItem } from './navigation'

declare module 'vue-router' {
  interface RouteMeta {
    title?: string
    favicon?: string
    tags?: string[]
    navigation?: readonly NavigationItem[]
  }
}

export {}
