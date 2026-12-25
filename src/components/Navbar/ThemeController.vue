<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, useId } from 'vue'
import { CheckIcon, ChevronDownIcon } from '@heroicons/vue/24/outline'
import { useI18n } from 'vue-i18n'
import { announceDropdownOpen, dropdownOpenEventName } from '@/composables/dropdownEvents'
import { useTheme, type ThemeSelection } from '@/composables/useTheme'
import ThemeSwatch from '@components/Navbar/ThemeSwatch.vue'
import type { ThemeName } from '@config/theme'

const { t } = useI18n()
const { selectedTheme, displayedTheme, availableThemes, selectTheme } = useTheme()
const rootElement = ref<HTMLElement | null>(null)
const triggerButton = ref<HTMLButtonElement | null>(null)
const isOpen = ref(false)
const menuId = useId()

function closeMenu(restoreFocus = false) {
  isOpen.value = false
  if (restoreFocus) {
    triggerButton.value?.focus()
  }
}

function toggleMenu() {
  isOpen.value = !isOpen.value
  if (isOpen.value) {
    announceDropdownOpen('theme')
    void nextTick(() =>
      rootElement.value?.querySelector<HTMLButtonElement>('[role="menuitemradio"]')?.focus(),
    )
  }
}

function chooseTheme(theme: ThemeSelection) {
  selectTheme(theme)
  closeMenu(true)
}

function themeLabel(theme: ThemeName) {
  return theme.charAt(0).toUpperCase() + theme.slice(1)
}

function handlePointerDown(event: PointerEvent) {
  if (!(event.target instanceof Node) || !rootElement.value?.contains(event.target)) {
    closeMenu()
  }
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && isOpen.value) {
    closeMenu(true)
  }
}

function handleMenuKeydown(event: KeyboardEvent) {
  if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
    return
  }

  const items = Array.from(
    rootElement.value?.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]') ?? [],
  )
  if (items.length === 0) {
    return
  }

  event.preventDefault()
  const currentIndex = items.indexOf(event.target as HTMLButtonElement)
  const nextIndex =
    event.key === 'Home'
      ? 0
      : event.key === 'End'
        ? items.length - 1
        : (currentIndex + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length
  items[nextIndex]?.focus()
}

function handleOtherDropdown(event: Event) {
  if ((event as CustomEvent<string>).detail !== 'theme') {
    closeMenu()
  }
}

onMounted(() => {
  document.addEventListener('pointerdown', handlePointerDown)
  window.addEventListener('keydown', handleKeydown)
  window.addEventListener(dropdownOpenEventName, handleOtherDropdown)
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', handlePointerDown)
  window.removeEventListener('keydown', handleKeydown)
  window.removeEventListener(dropdownOpenEventName, handleOtherDropdown)
})
</script>

<template>
  <div ref="rootElement" class="relative shrink-0" data-action-dropdown="theme">
    <button
      ref="triggerButton"
      type="button"
      class="btn btn-ghost btn-sm h-9 min-h-9 gap-2 px-2"
      :aria-label="t('navbar.selectTheme')"
      :aria-expanded="isOpen"
      aria-haspopup="menu"
      :aria-controls="menuId"
      @click="toggleMenu"
    >
      <ThemeSwatch :theme="displayedTheme" />
      <ChevronDownIcon class="size-3.5" aria-hidden="true" />
    </button>

    <ul
      v-if="isOpen"
      :id="menuId"
      role="menu"
      :aria-label="t('navbar.themeMenu')"
      @keydown="handleMenuKeydown"
      class="absolute right-0 top-full z-[60] mt-2 max-h-[calc(100dvh-5rem)] w-60 max-w-[calc(100vw-1rem)] overflow-y-auto rounded-box border border-base-300 bg-base-100 p-2 text-base-content shadow-xl"
    >
      <li role="none">
        <button
          type="button"
          role="menuitemradio"
          class="flex min-h-10 w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left text-sm hover:bg-base-200 focus-visible:outline-2 focus-visible:outline-primary"
          :aria-checked="selectedTheme === 'system'"
          @click="chooseTheme('system')"
        >
          <ThemeSwatch :theme="displayedTheme" />
          <span class="min-w-0 flex-1">{{ t('navbar.systemTheme') }}</span>
          <CheckIcon
            v-if="selectedTheme === 'system'"
            class="size-4 shrink-0 text-primary"
            aria-hidden="true"
          />
        </button>
      </li>
      <li v-for="theme in availableThemes" :key="theme" role="none">
        <button
          type="button"
          role="menuitemradio"
          class="flex min-h-10 w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left text-sm hover:bg-base-200 focus-visible:outline-2 focus-visible:outline-primary"
          :aria-checked="selectedTheme === theme"
          @click="chooseTheme(theme)"
        >
          <ThemeSwatch :theme="theme" />
          <span class="min-w-0 flex-1">{{ themeLabel(theme) }}</span>
          <CheckIcon
            v-if="selectedTheme === theme"
            class="size-4 shrink-0 text-primary"
            aria-hidden="true"
          />
        </button>
      </li>
    </ul>
  </div>
</template>
