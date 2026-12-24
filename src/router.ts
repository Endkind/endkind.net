import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { defaultSiteFavicon, defaultSiteName } from '@config/site'

const routeModules = import.meta.glob<{
  default: RouteRecordRaw | RouteRecordRaw[]
}>('./router/**/*.router.ts', { eager: true })

const routes = Object.values(routeModules).flatMap(({ default: route }) =>
  Array.isArray(route) ? route : [route],
)

function getFaviconLink() {
  const existingLink = document.querySelector<HTMLLinkElement>('link[rel~="icon"]')
  if (existingLink) {
    return existingLink
  }

  const link = document.createElement('link')
  link.rel = 'icon'
  document.head.append(link)
  return link
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

router.afterEach((to) => {
  document.title = typeof to.meta.title === 'string' ? to.meta.title : defaultSiteName
  getFaviconLink().setAttribute(
    'href',
    typeof to.meta.favicon === 'string' ? to.meta.favicon : defaultSiteFavicon,
  )
})

export default router
