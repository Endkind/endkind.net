import type { RouteRecordRaw } from 'vue-router'
import Page from '@/pages/Index.vue'

const route: RouteRecordRaw = {
  path: '/',
  name: 'index',
  component: Page,
  meta: {
    tags: ['home'],
    trackVisits: false,
  },
}

export default route
