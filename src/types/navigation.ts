import type { RouteLocationRaw } from 'vue-router'
import type { IconProviders, IconVariant } from '@/types/icon'

export type NavigationIconProviders = Pick<IconProviders, 'heroicon' | 'simpleIcon'>
export type NavigationIcon = IconVariant<'heroicon' | 'simpleIcon'>

interface NavigationItemBase {
  label: string
  labelKey?: string
  icon?: NavigationIcon
}

export type InternalNavigationItem = NavigationItemBase & {
  to: RouteLocationRaw
  href?: never
  target?: never
  children?: never
}

export type ExternalNavigationItem = NavigationItemBase & {
  href: string
  to?: never
  target?: '_blank' | '_self'
  children?: never
}

export interface NavigationGroup extends NavigationItemBase {
  children: readonly NavigationItem[]
  to?: never
  href?: never
  target?: never
}

export interface LinkedNavigationGroup extends NavigationItemBase {
  children: readonly NavigationItem[]
  to: RouteLocationRaw
  href?: never
  target?: never
}

export type NavigationDivider =
  | {
      type: 'divider'
      label?: never
      labelKey?: never
      icon?: never
    }
  | {
      type: 'divider'
      label: string
      labelKey?: string
      icon?: NavigationIcon
    }

export type NavigationItem =
  | InternalNavigationItem
  | ExternalNavigationItem
  | NavigationGroup
  | LinkedNavigationGroup
  | NavigationDivider
