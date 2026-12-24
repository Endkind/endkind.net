import 'vue-router'
import type { NavigationItem } from './navigation'

declare module 'vue-router' {
  interface RouteMeta {
    navigation?: readonly NavigationItem[]
  }
}

export {}
