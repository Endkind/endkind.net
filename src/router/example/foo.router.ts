import type { RouteRecordRaw } from 'vue-router'
import Page from '@/pages/example/Foo.vue'

const route: RouteRecordRaw = {
  path: 'foo',
  name: 'Example - Foo',
  component: Page,
  meta: {
    searchable: false,
    titleKey: 'example.foo.title',
    sections: [
      { id: 'overview', titleKey: 'example.foo.overview' },
      { id: 'configuration', titleKey: 'example.foo.configuration' },
      { id: 'usage', titleKey: 'example.foo.usage' },
    ],
  },
}

export default route
