<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue'
import { Bars3Icon, XMarkIcon } from '@heroicons/vue/24/outline'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import Menu from '@components/Navbar/Menu.vue'
import MobileDrawer from '@components/Navbar/MobileDrawer.vue'
import { matchesNavigationPath } from '@components/Navbar/routeMatcher'
import { defaultSiteFavicon, defaultSiteName } from '@config/site'
import { useNavigation } from '@/composables/useNavigation'
import type { NavigationItem } from '@/types/navigation'

defineOptions({ name: 'SiteNavbar' })

const props = withDefaults(defineProps<{ siteName?: string; autoOpenActiveMenu?: boolean }>(), {
  siteName: defaultSiteName,
  autoOpenActiveMenu: true,
})

const { navigation } = useNavigation()
const route = useRoute()
const router = useRouter()
const isOpen = ref(false)
const closeMenuRequest = ref(0)
const drawerId = useId()
const rootElement = ref<HTMLElement | null>(null)
const menuButton = ref<HTMLButtonElement | null>(null)

function isItemActive(item: NavigationItem): boolean {
  if ('type' in item) {
    return false
  }

  if ('href' in item) {
    return false
  }

  if ('to' in item && item.to !== undefined && matchesNavigationPath(router, item.to, route.path)) {
    return true
  }

  return 'children' in item && item.children !== undefined && item.children.some(isItemActive)
}

const activeNavigationId = computed(() => {
  const activeIndex = navigation.value.findIndex(isItemActive)
  return activeIndex < 0 ? undefined : `root.${activeIndex}`
})

function closeOpenMenus() {
  closeMenuRequest.value += 1
}

function closeNavigation() {
  closeOpenMenus()
  isOpen.value = false
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key !== 'Escape') {
    return
  }

  const activeMenuButton = rootElement.value?.querySelector<HTMLElement>(
    '[data-navigation-toggle][aria-expanded="true"]',
  )

  if (activeMenuButton) {
    closeOpenMenus()
    activeMenuButton?.focus()
  }

  if (isOpen.value) {
    closeNavigation()
  }
}

function handlePointerDown(event: PointerEvent) {
  if (!(event.target instanceof Element) || event.target.closest('[data-navigation-entry]')) {
    return
  }

  closeOpenMenus()
}

watch(isOpen, async (open) => {
  await nextTick()

  if (open) {
    rootElement.value
      ?.querySelector<HTMLElement>('.drawer-side aside button, .drawer-side aside a')
      ?.focus()
  } else {
    menuButton.value?.focus()
  }
})

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
  document.addEventListener('pointerdown', handlePointerDown)
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown)
  document.removeEventListener('pointerdown', handlePointerDown)
})
</script>

<template>
  <div ref="rootElement" class="drawer">
    <input
      :id="drawerId"
      v-model="isOpen"
      type="checkbox"
      class="drawer-toggle"
      aria-hidden="true"
      tabindex="-1"
    />

    <div class="drawer-content">
      <nav
        class="navbar min-h-16 border-b border-base-300 bg-base-100 px-4"
        aria-label="Primary navigation"
      >
        <div class="navbar-start min-w-0 gap-2">
          <button
            ref="menuButton"
            class="btn btn-ghost btn-square lg:hidden"
            type="button"
            :aria-expanded="isOpen"
            :aria-controls="`${drawerId}-side`"
            :aria-label="isOpen ? 'Close navigation' : 'Open navigation'"
            @click="isOpen = !isOpen"
          >
            <XMarkIcon v-if="isOpen" class="size-5" aria-hidden="true" />
            <Bars3Icon v-else class="size-5" aria-hidden="true" />
          </button>
          <RouterLink
            :to="{ name: 'index' }"
            class="site-home-link flex items-center gap-2 rounded-lg px-2 py-1 text-lg font-semibold hover:bg-base-200"
            @click="closeNavigation"
          >
            <img :src="defaultSiteFavicon" alt="" class="size-8 shrink-0 object-contain" />
            <span>{{ props.siteName }}</span>
          </RouterLink>
        </div>

        <div class="navbar-center hidden lg:flex">
          <Menu
            :items="navigation"
            desktop
            top-level
            :close-version="closeMenuRequest"
            :active-navigation-id="activeNavigationId"
            @select="closeNavigation"
          />
        </div>

        <div class="navbar-end gap-2">
          <slot name="actions" />
        </div>
      </nav>
    </div>

    <MobileDrawer
      :drawer-id="drawerId"
      :items="navigation"
      :close-version="closeMenuRequest"
      :open="isOpen"
      :auto-open-active-menu="props.autoOpenActiveMenu"
      @close="closeNavigation"
      @select="closeNavigation"
    />
  </div>
</template>
