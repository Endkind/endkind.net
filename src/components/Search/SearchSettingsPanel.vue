<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { CheckIcon, XMarkIcon } from '@heroicons/vue/24/outline'
import type { SearchSettings } from '@/types/search'

const props = defineProps<{ settings: SearchSettings }>()
const emit = defineEmits<{
  displayChange: [key: keyof SearchSettings['display'], enabled: boolean]
  searchChange: [key: keyof SearchSettings['searchIn'], enabled: boolean]
  reset: []
}>()
const { t } = useI18n()

const displayOptions = [
  { key: 'preferTitle', label: 'search.preferTitle' },
  { key: 'path', label: 'search.path' },
  { key: 'tags', label: 'search.tags' },
] as const
const searchOptions = [
  { key: 'title', label: 'search.title' },
  { key: 'tags', label: 'search.tagField' },
  { key: 'sections', label: 'search.sections' },
  { key: 'name', label: 'search.name' },
] as const

function isLastSearchField(key: keyof SearchSettings['searchIn']) {
  return (
    props.settings.searchIn[key] &&
    Object.values(props.settings.searchIn).filter(Boolean).length === 1
  )
}

function emitDisplayChange(key: keyof SearchSettings['display'], event: Event) {
  emit('displayChange', key, (event.currentTarget as HTMLInputElement).checked)
}

function emitSearchChange(key: keyof SearchSettings['searchIn'], event: Event) {
  emit('searchChange', key, (event.currentTarget as HTMLInputElement).checked)
}
</script>

<template>
  <section class="shrink-0 border-b border-base-300 px-4 py-4 sm:px-6">
    <div class="grid gap-5 sm:grid-cols-2 sm:gap-8">
      <fieldset class="space-y-2">
        <legend class="mb-2 text-xs font-semibold uppercase tracking-wide text-base-content/60">
          {{ t('search.display') }}
        </legend>
        <label
          v-for="option in displayOptions"
          :key="option.key"
          class="flex min-h-9 items-center justify-between gap-4 text-sm"
        >
          <span>{{ t(option.label) }}</span>
          <span class="relative grid shrink-0 place-items-center">
            <input
              type="checkbox"
              class="toggle toggle-sm"
              :checked="props.settings.display[option.key]"
              :aria-label="t(option.label)"
              @change="emitDisplayChange(option.key, $event)"
            />
            <CheckIcon
              class="pointer-events-none absolute right-1 size-3 text-primary-content"
              aria-hidden="true"
            />
            <XMarkIcon
              class="pointer-events-none absolute left-1 size-3 text-base-content/60"
              aria-hidden="true"
            />
          </span>
        </label>
      </fieldset>

      <fieldset class="space-y-2">
        <legend class="mb-2 text-xs font-semibold uppercase tracking-wide text-base-content/60">
          {{ t('search.searchIn') }}
        </legend>
        <label
          v-for="option in searchOptions"
          :key="option.key"
          class="flex min-h-9 items-center justify-between gap-4 text-sm"
        >
          <span>{{ t(option.label) }}</span>
          <span class="relative grid shrink-0 place-items-center">
            <input
              type="checkbox"
              class="toggle toggle-sm"
              :checked="props.settings.searchIn[option.key]"
              :disabled="isLastSearchField(option.key)"
              :aria-label="t(option.label)"
              @change="emitSearchChange(option.key, $event)"
            />
            <CheckIcon
              class="pointer-events-none absolute right-1 size-3 text-primary-content"
              aria-hidden="true"
            />
            <XMarkIcon
              class="pointer-events-none absolute left-1 size-3 text-base-content/60"
              aria-hidden="true"
            />
          </span>
        </label>
      </fieldset>
    </div>
    <button type="button" class="btn btn-ghost btn-sm mt-4 px-2" @click="emit('reset')">
      {{ t('search.reset') }}
    </button>
  </section>
</template>
