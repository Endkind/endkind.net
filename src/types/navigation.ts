import type { Component } from 'vue'
import type { SimpleIcon as SimpleIconData } from 'simple-icons'
import type { RouteLocationRaw } from 'vue-router'

export interface NavigationIconProviders {
  heroicon: Component
  simpleIcon: Pick<SimpleIconData, 'title' | 'path'>
}

export type NavigationIcon = {
  [Provider in keyof NavigationIconProviders]: Pick<NavigationIconProviders, Provider> & {
    [Other in Exclude<keyof NavigationIconProviders, Provider>]?: never
  }
}[keyof NavigationIconProviders]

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
