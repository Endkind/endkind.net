import { readFileSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import { getDaisyUiThemeConfig } from './src/config/theme.ts'

const themeSource = readFileSync(
  fileURLToPath(new URL('./src/css/style.css', import.meta.url)),
  'utf8',
)
const daisyUiThemeConfig = getDaisyUiThemeConfig(themeSource)

const daisyUiThemeConfigPlugin = {
  name: 'daisyui-theme-config',
  transformIndexHtml(html: string) {
    return html.replace('__DAISYUI_THEME_NAMES__', daisyUiThemeConfig.themes.join(','))
  },
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    vueDevTools({ launchEditor: 'webstorm' }),
    daisyUiThemeConfigPlugin,
    tailwindcss(),
  ],
  define: {
    __DAISYUI_THEME_CONFIG__: JSON.stringify(daisyUiThemeConfig),
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      '@assets': fileURLToPath(new URL('./src/assets', import.meta.url)),
      '@components': fileURLToPath(new URL('./src/components', import.meta.url)),
      '@composables': fileURLToPath(new URL('./src/composables', import.meta.url)),
      '@config': fileURLToPath(new URL('./src/config', import.meta.url)),
      '@css': fileURLToPath(new URL('./src/css', import.meta.url)),
      '@lang': fileURLToPath(new URL('./src/lang', import.meta.url)),
      '@stores': fileURLToPath(new URL('./src/stores', import.meta.url)),
      '@ts': fileURLToPath(new URL('./src/ts', import.meta.url)),
    },
  },
})
