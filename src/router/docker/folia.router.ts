import type { RouteRecordRaw } from 'vue-router'
import Page from '@/pages/docker/Folia.vue'

const route: RouteRecordRaw = {
  path: 'folia',
  name: 'Docker - Folia',
  component: Page,
  meta: {
    titleKey: 'docker.folia.title',
    favicon: '/favicon/docker/folia.svg',
    tags: ['minecraft', 'server', 'docker'],
  },
}

export default route
