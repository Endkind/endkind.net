import type { RouteRecordRaw } from 'vue-router'
import Page from '@/pages/docker/PaperMC.vue'
import favicon from '@public/favicon/docker/papermc.svg'

const route: RouteRecordRaw = {
  path: '/docker/papermc',
  name: 'Docker - PacperMC',
  component: Page,
  meta: {
    title: 'PaperMC Versions Overview',
    favicon,
  },
}

export default route
