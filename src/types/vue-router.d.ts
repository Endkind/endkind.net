import 'vue-router'
import type { NavigationItem } from './navigation'
import type { RouteSearchIcon, RouteSearchSection } from './search'

declare module 'vue-router' {
  interface RouteMeta {
    titleKey?: string
    favicon?: string
    tags?: string[]
    navigation?: readonly NavigationItem[]
    icon?: RouteSearchIcon
    sections?: readonly RouteSearchSection[]
    trackVisits?: boolean
    searchable?: boolean
  }
}

export {}
