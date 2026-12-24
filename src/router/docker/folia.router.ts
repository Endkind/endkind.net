import type { RouteRecordRaw } from 'vue-router'
import Page from '@/pages/docker/Folia.vue'
import favicon from '@public/favicon/docker/folia.svg'

const route: RouteRecordRaw = {
  path: '/docker/folia',
  name: 'Docker - Folia',
  component: Page,
  meta: {
    title: 'Folia Versions Overview',
    favicon,
  },
}

export default route
