import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'

const routeModules = import.meta.glob<{
  default: RouteRecordRaw | RouteRecordRaw[]
}>('./router/**/*.router.ts', { eager: true })

const routes = Object.values(routeModules).flatMap(({ default: route }) =>
  Array.isArray(route) ? route : [route],
)

const defaultTitle = document.title
let faviconLink = document.querySelector<HTMLLinkElement>('link[rel~="icon"]')
const defaultFavicon = faviconLink?.getAttribute('href') ?? null
const hasDefaultFaviconLink = faviconLink !== null

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

router.afterEach((to) => {
  if (typeof to.meta.title === 'string') {
    document.title = to.meta.title
  } else {
    document.title = defaultTitle
  }

  if (typeof to.meta.favicon === 'string') {
    if (!faviconLink) {
      faviconLink = document.createElement('link')
      faviconLink.rel = 'icon'
      document.head.append(faviconLink)
    }

    faviconLink.setAttribute('href', to.meta.favicon)
  } else if (faviconLink) {
    if (hasDefaultFaviconLink) {
      if (defaultFavicon === null) {
        faviconLink.removeAttribute('href')
      } else {
        faviconLink.setAttribute('href', defaultFavicon)
      }
    } else {
      faviconLink.remove()
      faviconLink = null
    }
  }
})

export default router
