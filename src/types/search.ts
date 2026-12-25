import type { Component, CSSProperties } from 'vue'

export type CssColor = NonNullable<CSSProperties['color']>

export type RouteSearchIcon =
  | { heroicon: Component; color?: CssColor; simpleIcon?: never; image?: never }
  | { simpleIcon: string; color?: CssColor | 'brand'; heroicon?: never; image?: never }
  | { image: string; heroicon?: never; simpleIcon?: never; color?: never }

export interface RouteSearchSection {
  id: string
  titleKey: string
}

export interface SearchSettings {
  display: {
    preferTitle: boolean
    path: boolean
    tags: boolean
  }
  searchIn: {
    title: boolean
    tags: boolean
    sections: boolean
    name: boolean
  }
}
