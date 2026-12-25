import { DocumentTextIcon } from '@heroicons/vue/24/outline'
import type { SearchSettings } from '@/types/search'

export const searchConfig = {
  popularPagesUrl: '/api/search/popular',
  popularPagesTimeoutMs: 3000,
  suggestionsPerSection: 5,
  fallbackIcon: DocumentTextIcon,
  defaults: {
    display: {
      preferTitle: true,
      path: true,
      tags: false,
    },
    searchIn: {
      title: true,
      tags: true,
      sections: true,
      name: true,
    },
  } satisfies SearchSettings,
} as const
