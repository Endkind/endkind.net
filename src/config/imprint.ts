import type { RouteLocationRaw } from 'vue-router'

export interface ImprintDomain {
  displayName: string
  url: string
  includeSubdomains: boolean
}

interface ImprintConfig {
  operator: {
    name: string
    street: string
    postalCode: string
    city: string
    countryCode: string
    email: string
  }
  domains: ImprintDomain[]
  permittedUsesRoute?: RouteLocationRaw
}

export const imprintConfig: ImprintConfig = {
  operator: {
    name: 'Alexander Vetugov',
    street: 'Schwalbenstr. 19',
    postalCode: '74613',
    city: 'Öhringen',
    countryCode: 'DE',
    email: 'support@endkind.net',
  },
  domains: [
    {
      displayName: 'endkind.github.io',
      url: 'https://endkind.github.io',
      includeSubdomains: false,
    },
    {
      displayName: 'endkind.zip',
      url: 'https://endkind.zip',
      includeSubdomains: true,
    },
    {
      displayName: 'jmp.zip',
      url: 'https://jmp.zip',
      includeSubdomains: true,
    },
    {
      displayName: 'werbung.bot',
      url: 'https://werbung.bot',
      includeSubdomains: true,
    },
  ],
}
