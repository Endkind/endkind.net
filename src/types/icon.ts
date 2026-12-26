import type { Component } from 'vue'
import type { SimpleIcon as SimpleIconData } from 'simple-icons'

export interface IconProviders {
  heroicon: Component
  simpleIcon: Pick<SimpleIconData, 'title' | 'path'> & Partial<Pick<SimpleIconData, 'hex'>>
  localImage: { src: string; alt?: string }
  externalImage: {
    src: `https://${string}` | `http://${string}`
    alt?: string
  }
}

export type IconVariant<Provider extends keyof IconProviders> = {
  [Key in Provider]: { [Variant in Key]: IconProviders[Key] } & {
    [Other in Exclude<keyof IconProviders, Key>]?: never
  }
}[Provider]
