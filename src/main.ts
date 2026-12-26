import { createApp } from 'vue'
import { createPinia } from 'pinia'
import '@css/style.css'
import '@css/markdown.css'
import App from './App.vue'
import router from './router.ts'
import { i18n } from './i18n'
import { initializeTheme } from '@/composables/useTheme'

const app = createApp(App)

initializeTheme()
app.use(createPinia())
app.use(i18n)
app.use(router)

await router.isReady()
app.mount('#app')
