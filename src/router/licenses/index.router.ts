import type { RouteRecordRaw } from 'vue-router'
import Page from '@/pages/licenses/Index.vue'

const route: RouteRecordRaw = {
  path: '/licenses',
  name: 'Licenses',
  component: Page,
  meta: { tags: ['licenses', 'open source', 'legal'] },
}

export default route
