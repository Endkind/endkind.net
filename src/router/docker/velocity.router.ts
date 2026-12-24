import type { RouteRecordRaw } from 'vue-router'
import Page from '@/pages/docker/Velocity.vue'

const route: RouteRecordRaw = {
  path: '/docker/velocity',
  name: 'Docker - Velocity',
  component: Page,
  meta: {
    title: 'Velocity Versions Overview',
    favicon: '/favicon/docker/velocity.svg',
  },
}

export default route
