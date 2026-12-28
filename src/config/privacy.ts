import { siteOperator } from '@config/site'

export type HostingMode = 'external' | 'self-hosted'

export interface PrivacyConfig {
  lastUpdated: string
  responsibleParty: typeof siteOperator
  hosting: {
    mode: HostingMode
    provider: string | null
    serverLocation: string | null
    processingAgreement: boolean
  }
  contact: {
    email: string
    emailProvider: string | null
  }
  localStorage: {
    themeKey: string
    searchSettingsKey: string
    searchVisitsKey: string
  }
}

export const privacyStorageKeys = {
  theme: 'endkind:theme',
  searchSettings: 'endkind:search:settings',
  searchVisits: 'endkind:search:visits',
} as const

export const privacyConfig = {
  lastUpdated: '2026-12-28',
  responsibleParty: siteOperator,
  hosting: {
    mode: 'external',
    provider: 'IONOS SE',
    serverLocation: 'DE',
    processingAgreement: true,
  },
  contact: {
    email: siteOperator.email,
    emailProvider: 'Google Workspace',
  },
  localStorage: {
    themeKey: privacyStorageKeys.theme,
    searchSettingsKey: privacyStorageKeys.searchSettings,
    searchVisitsKey: privacyStorageKeys.searchVisits,
  },
} satisfies PrivacyConfig
