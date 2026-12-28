<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId } from 'vue'
import { CheckIcon, ChevronDownIcon, GlobeAltIcon } from '@heroicons/vue/24/outline'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { availableLanguages, fallbackLanguage, getLanguageBySlug } from '@config/language'
import { announceDropdownOpen, dropdownOpenEventName } from '@/composables/dropdownEvents'
import { getLanguageFromPath, withLanguagePrefix } from '@/router/language'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const selectedLanguage = computed(
  () => getLanguageFromPath(route.path) ?? getLanguageBySlug(fallbackLanguage)!,
)
const rootElement = ref<HTMLElement | null>(null)
const triggerButton = ref<HTMLButtonElement | null>(null)
const isOpen = ref(false)
const menuId = useId()

function closeMenu(restoreFocus = false) {
  isOpen.value = false
  if (restoreFocus) {
    triggerButton.value?.focus({ preventScroll: true })
  }
}

function toggleMenu() {
  isOpen.value = !isOpen.value
  if (isOpen.value) {
    announceDropdownOpen('language')
    void nextTick(() =>
      rootElement.value
        ?.querySelector<HTMLButtonElement>('[role="menuitemradio"]')
        ?.focus({ preventScroll: true }),
    )
  }
}

async function chooseLanguage(language: (typeof availableLanguages)[number]) {
  closeMenu(true)
  if (language.slug === selectedLanguage.value.slug) {
    return
  }

  await router.replace({
    path: withLanguagePrefix(route.path, language),
    query: route.query,
    hash: route.hash,
  })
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
  if ((event as CustomEvent<string>).detail !== 'language') {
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
  <div ref="rootElement" class="relative shrink-0" data-action-dropdown="language">
    <button
      ref="triggerButton"
      type="button"
      class="btn btn-ghost btn-sm h-9 min-h-9 gap-2 px-2"
      :aria-label="t('navbar.selectLanguage')"
      :aria-expanded="isOpen"
      aria-haspopup="menu"
      :aria-controls="menuId"
      @click="toggleMenu"
    >
      <GlobeAltIcon class="size-4" aria-hidden="true" />
      <ChevronDownIcon class="size-3.5" aria-hidden="true" />
    </button>

    <ul
      v-if="isOpen"
      :id="menuId"
      role="menu"
      :aria-label="t('navbar.languageMenu')"
      @keydown="handleMenuKeydown"
      class="absolute right-0 top-full z-[60] mt-2 max-h-[calc(100dvh-5rem)] w-56 max-w-[calc(100vw-1rem)] overflow-y-auto rounded-box border border-base-300 bg-base-100 p-2 text-base-content shadow-xl"
    >
      <li v-for="language in availableLanguages" :key="language.slug" role="none">
        <button
          type="button"
          role="menuitemradio"
          :aria-label="`${language.slug.toUpperCase()} ${language.nativeName}`"
          class="grid min-h-10 w-full grid-cols-[3.5rem_minmax(0,1fr)_1rem] items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm hover:bg-base-200 focus-visible:outline-2 focus-visible:outline-primary"
          :aria-checked="selectedLanguage.slug === language.slug"
          @click="chooseLanguage(language)"
        >
          <span
            class="flex items-center justify-center font-[inherit] text-sm font-semibold leading-none"
            >{{ language.slug.toUpperCase() }}</span
          >
          <span class="flex min-w-0 items-center font-[inherit] text-sm leading-none">{{
            language.nativeName
          }}</span>
          <CheckIcon
            v-if="selectedLanguage.slug === language.slug"
            class="size-4 shrink-0 text-primary"
            stroke-width="2.5"
            aria-hidden="true"
          />
        </button>
      </li>
    </ul>
  </div>
</template>
