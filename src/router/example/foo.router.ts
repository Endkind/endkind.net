import type { RouteRecordRaw } from 'vue-router'
import Page from '@/pages/Index.vue'

const route: RouteRecordRaw = {
  path: 'foo',
  name: 'Example - Foo',
  component: Page,
}

export default route
