import type { RouteRecordRaw } from 'vue-router'
import Page from '@/pages/Index.vue'

const route: RouteRecordRaw = {
  path: '/',
  name: 'index',
  component: Page,
}

export default route
