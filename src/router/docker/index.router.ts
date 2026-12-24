import type { RouteRecordRaw } from 'vue-router'
import Page from '@/pages/docker/Index.vue'

const route: RouteRecordRaw = {
  path: '/docker',
  name: 'Docker',
  component: Page,
}

export default route
