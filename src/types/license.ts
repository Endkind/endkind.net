import type { IconProviders, IconVariant } from '@/types/icon'

export type LicenseIcon = IconVariant<keyof IconProviders>

export interface LicenseManifest {
  name: string
  description: string
  website?: string
  repository?: string
  license: string
  icon?: LicenseIcon
}

export type License = LicenseManifest & { slug: string }

export interface AdditionalLicenseDocument {
  filename: string
  content: string
}

export interface LicenseDetails extends License {
  licenseText: string
  additionalDocuments: AdditionalLicenseDocument[]
}
