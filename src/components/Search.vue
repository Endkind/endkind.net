<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useAttrs } from 'vue'
import { MagnifyingGlassIcon } from '@heroicons/vue/24/outline'
import { useI18n } from 'vue-i18n'
import SearchDialog from '@components/Search/SearchDialog.vue'
import { announceDropdownOpen } from '@composables/dropdownEvents'

defineOptions({ name: 'PageSearch', inheritAttrs: false })

const props = withDefaults(
  defineProps<{ mobile?: boolean; mobileFocusTarget?: HTMLElement | null }>(),
  { mobile: false, mobileFocusTarget: null },
)
const emit = defineEmits<{ opened: []; requestOpen: [] }>()
const { t, locale } = useI18n()
const attrs = useAttrs()
const isOpen = ref(false)
const triggerButton = ref<HTMLButtonElement | null>(null)
const dialog = ref<{ focusInput: () => void } | null>(null)
const restoreFocusToMenu = ref(false)

const shortcut = computed(() => {
  const platform = typeof navigator === 'undefined' ? '' : navigator.platform
  const isApple = /Mac|iPhone|iPad|iPod/u.test(platform)
  return isApple ? '⌘ K' : locale.value.toLowerCase().startsWith('de') ? 'Strg + K' : 'Ctrl + K'
})

function openSearch(source: 'desktop' | 'mobile' | 'keyboard' = 'desktop') {
  if (props.mobile) {
    emit('requestOpen')
    return
  }

  if (isOpen.value) {
    void nextTick(() => dialog.value?.focusInput())
    return
  }

  restoreFocusToMenu.value =
    source === 'mobile' ||
    (source === 'keyboard' && Boolean(document.activeElement?.closest('.drawer-side')))
  announceDropdownOpen('search')
  isOpen.value = true
  emit('opened')
}

async function closeSearch(navigating = false) {
  isOpen.value = false
  if (navigating) {
    return
  }

  await nextTick()
  if (restoreFocusToMenu.value) {
    const focusTarget = props.mobileFocusTarget ?? triggerButton.value
    focusTarget?.focus()
  } else {
    triggerButton.value?.focus()
  }
}

function handleGlobalKeydown(event: KeyboardEvent) {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    openSearch('keyboard')
  } else if (event.key === 'Escape' && isOpen.value) {
    event.preventDefault()
    void closeSearch()
  }
}

onMounted(() => {
  if (!props.mobile) {
    window.addEventListener('keydown', handleGlobalKeydown)
  }
})

onBeforeUnmount(() => window.removeEventListener('keydown', handleGlobalKeydown))

defineExpose({ open: openSearch })
</script>

<template>
  <div class="contents">
    <button
      ref="triggerButton"
      v-bind="attrs"
      type="button"
      class="btn btn-ghost btn-sm h-9 min-h-9 gap-2 px-3 text-left font-normal text-base-content/70 hover:bg-base-200"
      :class="props.mobile ? 'w-full justify-start' : 'shrink-0'"
      :data-search-trigger="props.mobile ? 'mobile' : 'desktop'"
      :aria-label="`${t('search.open')} (${shortcut})`"
      @click="openSearch(props.mobile ? 'mobile' : 'desktop')"
    >
      <MagnifyingGlassIcon class="size-4 shrink-0" aria-hidden="true" />
      <span>{{ t('search.open') }}</span>
      <kbd
        class="kbd kbd-sm ml-auto border-base-300 bg-base-100 px-1.5 text-xs text-base-content/60"
        >{{ shortcut }}</kbd
      >
    </button>
    <SearchDialog
      v-if="!props.mobile"
      ref="dialog"
      :open="isOpen"
      @close="closeSearch()"
      @navigate="closeSearch(true)"
    />
  </div>
</template>
