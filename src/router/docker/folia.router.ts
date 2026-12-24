import type { RouteRecordRaw } from 'vue-router'
import Page from '@/pages/docker/Folia.vue'

const route: RouteRecordRaw = {
  path: '/docker/folia',
  name: 'Docker - Folia',
  component: Page,
  meta: {
    title: 'Folia Versions Overview',
    favicon: '/favicon/docker/folia.svg',
  },
}

export default route
