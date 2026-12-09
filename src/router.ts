import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'

const routeModules = import.meta.glob<{
  default: RouteRecordRaw | RouteRecordRaw[]
}>('./router/**/*.router.ts', { eager: true })

const routes = Object.values(routeModules).flatMap(({ default: route }) =>
  Array.isArray(route) ? route : [route],
)

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

export default router
