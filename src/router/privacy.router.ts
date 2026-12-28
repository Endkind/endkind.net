import type { RouteRecordRaw } from 'vue-router'
import Page from '@/pages/Privacy.vue'

const route: RouteRecordRaw = {
  path: '/privacy',
  name: 'Privacy',
  component: Page,
  meta: {
    titleKey: 'privacy.title',
    tags: ['privacy', 'data protection', 'legal', 'gdpr'],
    sections: [
      { id: 'responsible', titleKey: 'privacy.sections.responsible.title' },
      { id: 'hosting', titleKey: 'privacy.sections.hosting.title' },
      { id: 'local-storage', titleKey: 'privacy.sections.localStorage.title' },
      { id: 'contact', titleKey: 'privacy.sections.contact.title' },
      { id: 'rights', titleKey: 'privacy.sections.rights.title' },
    ],
  },
}

export default route
