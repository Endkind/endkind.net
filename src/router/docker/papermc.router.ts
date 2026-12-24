import type { RouteRecordRaw } from 'vue-router'
import Page from '@/pages/docker/PaperMC.vue'

const route: RouteRecordRaw = {
  path: '/docker/papermc',
  name: 'Docker - PacperMC',
  component: Page,
  meta: {
    title: 'PaperMC Versions Overview',
    favicon: '/favicon/docker/papermc.svg',
  },
}

export default route
