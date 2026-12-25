import type { RouteRecordRaw } from 'vue-router'
import Page from '@/pages/docker/Waterfall.vue'

const route: RouteRecordRaw = {
  path: 'waterfall',
  name: 'Docker - Waterfall',
  component: Page,
  meta: {
    titleKey: 'docker.waterfall.title',
    favicon: '/favicon/docker/waterfall.svg',
    tags: ['minecraft', 'proxy', 'docker'],
  },
}

export default route
