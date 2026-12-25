import type { RouteRecordRaw } from 'vue-router'
import Page from '@/pages/docker/Velocity.vue'

const route: RouteRecordRaw = {
  path: 'velocity',
  name: 'Docker - Velocity',
  component: Page,
  meta: {
    title: 'Velocity Versions Overview',
    favicon: '/favicon/docker/velocity.svg',
    tags: ['minecraft', 'proxy', 'docker'],
  },
}

export default route
