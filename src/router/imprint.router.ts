import type { RouteRecordRaw } from 'vue-router'
import Page from '@/pages/Imprint.vue'
import { imprintConfig } from '@config/imprint'

const route: RouteRecordRaw = {
  path: '/imprint',
  name: 'Imprint',
  component: Page,
  meta: {
    titleKey: 'imprint.title',
    tags: ['imprint', 'legal', 'provider'],
    sections: [
      { id: 'provider', titleKey: 'imprint.sections.provider.title' },
      ...(imprintConfig.domains.length > 0
        ? [{ id: 'scope', titleKey: 'imprint.sections.scope.title' }]
        : []),
      { id: 'content-liability', titleKey: 'imprint.sections.contentLiability.title' },
      { id: 'external-links', titleKey: 'imprint.sections.externalLinks.title' },
      { id: 'copyright', titleKey: 'imprint.sections.copyright.title' },
    ],
  },
}

export default route
