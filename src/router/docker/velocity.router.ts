import type { RouteRecordRaw } from 'vue-router'
import Page from '@/pages/docker/Velocity.vue'
import favicon from '@public/favicon/docker/velocity.svg'

const route: RouteRecordRaw = {
  path: '/docker/velocity',
  name: 'Docker - Velocity',
  component: Page,
  meta: {
    title: 'Velocity Versions Overview',
    favicon,
  },
}

export default route
