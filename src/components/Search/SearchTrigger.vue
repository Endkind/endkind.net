<script setup lang="ts">
import { computed } from 'vue'
import { MagnifyingGlassIcon } from '@heroicons/vue/24/outline'
import { useI18n } from 'vue-i18n'

const props = withDefaults(defineProps<{ mobile?: boolean }>(), { mobile: false })
const emit = defineEmits<{ open: [] }>()
const { t, locale } = useI18n()

const shortcut = computed(() => {
  const platform = typeof navigator === 'undefined' ? '' : navigator.platform
  const isApple = /Mac|iPhone|iPad|iPod/u.test(platform)
  return isApple ? '⌘ K' : locale.value.toLowerCase().startsWith('de') ? 'Strg + K' : 'Ctrl + K'
})
</script>

<template>
  <button
    type="button"
    class="btn btn-ghost btn-sm h-9 min-h-9 gap-2 px-3 text-left font-normal text-base-content/70 hover:bg-base-200"
    :class="props.mobile ? 'w-full justify-start' : 'shrink-0'"
    :data-search-trigger="props.mobile ? 'mobile' : 'desktop'"
    :aria-label="`${t('search.open')} (${shortcut})`"
    @click="emit('open')"
  >
    <MagnifyingGlassIcon class="size-4 shrink-0" aria-hidden="true" />
    <span>{{ t('search.open') }}</span>
    <kbd
      class="kbd kbd-sm ml-auto border-base-300 bg-base-100 px-1.5 text-xs text-base-content/60"
      >{{ shortcut }}</kbd
    >
  </button>
</template>
