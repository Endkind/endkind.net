<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue'
import { Bars3Icon, XMarkIcon } from '@heroicons/vue/24/outline'
import { useI18n } from 'vue-i18n'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import Menu from '@components/Navbar/Menu.vue'
import MobileDrawer from '@components/Navbar/MobileDrawer.vue'
import ThemeController from '@components/Navbar/ThemeController.vue'
import LanguageSelector from '@components/Navbar/LanguageSelector.vue'
import SearchDialog from '@components/Search/SearchDialog.vue'
import SearchTrigger from '@components/Search/SearchTrigger.vue'
import { matchesNavigationPath } from '@components/Navbar/routeMatcher'
import { announceDropdownOpen, dropdownOpenEventName } from '@composables/dropdownEvents'
import { fallbackLanguage, getLanguageBySlug } from '@config/language'
import { defaultSiteFavicon, defaultSiteName } from '@config/site'
import { useNavigation } from '@composables/useNavigation'
import { getLanguageFromPath, localizedRouteTarget } from '@/router/language'
import type { NavigationItem } from '@/types/navigation'

defineOptions({ name: 'SiteNavbar' })

const props = withDefaults(defineProps<{ siteName?: string; autoOpenActiveMenu?: boolean }>(), {
  siteName: defaultSiteName,
  autoOpenActiveMenu: true,
})

const { navigation } = useNavigation()
const route = useRoute()
const router = useRouter()
const { t } = useI18n()
const currentLanguage = computed(
  () => getLanguageFromPath(route.path) ?? getLanguageBySlug(fallbackLanguage)!,
)
const homeTarget = computed(() =>
  localizedRouteTarget(router, { name: 'index' }, currentLanguage.value),
)
const isOpen = ref(false)
const closeMenuRequest = ref(0)
const drawerId = useId()
const rootElement = ref<HTMLElement | null>(null)
const menuButton = ref<HTMLButtonElement | null>(null)
const searchIsOpen = ref(false)
const restoreSearchFocusToMenu = ref(false)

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
  if (event.key !== 'Escape' || searchIsOpen.value || event.defaultPrevented) {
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

function handleDropdownOpen(event: Event) {
  if ((event as CustomEvent<string>).detail !== 'navigation') {
    closeOpenMenus()
  }
}

watch(isOpen, async (open) => {
  await nextTick()

  if (open) {
    rootElement.value
      ?.querySelector<HTMLElement>('.drawer-side aside button, .drawer-side aside a')
      ?.focus()
  } else if (!searchIsOpen.value) {
    menuButton.value?.focus()
  }
})

function openSearch(source: 'desktop' | 'mobile' | 'keyboard') {
  restoreSearchFocusToMenu.value = source === 'mobile' || (source === 'keyboard' && isOpen.value)
  closeNavigation()
  announceDropdownOpen('search')
  searchIsOpen.value = true
}

async function closeSearch(navigating = false) {
  searchIsOpen.value = false
  if (navigating) {
    return
  }

  await nextTick()
  if (restoreSearchFocusToMenu.value) {
    menuButton.value?.focus()
  } else {
    rootElement.value?.querySelector<HTMLButtonElement>('[data-search-trigger="desktop"]')?.focus()
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
  window.addEventListener(dropdownOpenEventName, handleDropdownOpen)
  document.addEventListener('pointerdown', handlePointerDown)
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown)
  window.removeEventListener(dropdownOpenEventName, handleDropdownOpen)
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
        :aria-label="t('navbar.primaryNavigation')"
      >
        <div class="navbar-start min-w-0 gap-2">
          <button
            ref="menuButton"
            class="btn btn-ghost btn-square lg:hidden"
            type="button"
            :aria-expanded="isOpen"
            :aria-controls="`${drawerId}-side`"
            :aria-label="isOpen ? t('navbar.closeNavigation') : t('navbar.openNavigation')"
            @click="isOpen = !isOpen"
          >
            <XMarkIcon v-if="isOpen" class="size-5" aria-hidden="true" />
            <Bars3Icon v-else class="size-5" aria-hidden="true" />
          </button>
          <RouterLink
            :to="homeTarget"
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
          <SearchTrigger class="hidden lg:inline-flex" @open="openSearch('desktop')" />
          <slot name="actions">
            <ThemeController />
            <LanguageSelector />
          </slot>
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
      @open-search="openSearch('mobile')"
    />
    <SearchDialog
      :open="searchIsOpen"
      @close="closeSearch()"
      @navigate="closeSearch(true)"
      @request-open="openSearch('keyboard')"
    />
  </div>
</template>
