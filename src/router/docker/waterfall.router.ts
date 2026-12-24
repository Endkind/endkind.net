import type { RouteRecordRaw } from 'vue-router'
import Page from '@/pages/docker/Waterfall.vue'

const route: RouteRecordRaw = {
  path: '/docker/waterfall',
  name: 'Docker - Waterfall',
  component: Page,
  meta: {
    title: 'Waterfall Versions Overview',
    favicon: '/favicon/docker/waterfall.svg',
  },
}

export default route
