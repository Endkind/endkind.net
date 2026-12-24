import type { RouteRecordRaw } from 'vue-router'
import Page from '@/pages/docker/Waterfall.vue'
import favicon from '@public/favicon/docker/waterfall.svg'

const route: RouteRecordRaw = {
  path: '/docker/waterfall',
  name: 'Docker - Waterfall',
  component: Page,
  meta: {
    title: 'Waterfall Versions Overview',
    favicon,
  },
}

export default route
