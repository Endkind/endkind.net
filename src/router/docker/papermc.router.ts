import type { RouteRecordRaw } from 'vue-router'
import Page from '@/pages/docker/PaperMC.vue'

const route: RouteRecordRaw = {
  path: 'papermc',
  name: 'Docker - PaperMC',
  component: Page,
  meta: {
    title: 'PaperMC Versions Overview',
    favicon: '/favicon/docker/papermc.svg',
    tags: ['minecraft', 'server', 'docker'],
  },
}

export default route
