import type { RouteRecordRaw } from 'vue-router'
import Page from '@/pages/licenses/Detail.vue'

const route: RouteRecordRaw = {
  path: ':slug',
  name: 'License details',
  component: Page,
  meta: { tags: ['license', 'open source', 'legal'] },
}

export default route
