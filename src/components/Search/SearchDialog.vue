<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { Cog6ToothIcon, MagnifyingGlassIcon, XMarkIcon } from '@heroicons/vue/24/outline'
import { fallbackLanguage, getLanguageBySlug } from '@config/language'
import { searchConfig } from '@config/search'
import SearchResultsList from '@components/Search/SearchResultsList.vue'
import SearchSettingsPanel from '@components/Search/SearchSettingsPanel.vue'
import { getLanguageFromPath, localizedRouteTarget } from '@/router/language'
import {
  findSearchResults,
  getDisplayName,
  getSearchablePages,
  getSuggestionGroups,
  type SearchResultGroup,
  type SearchResult,
} from '@/search'
import { fetchPopularPageNames } from '@/search/popular'
import {
  loadSearchSettings,
  resetSearchSettings,
  saveSearchSettings,
  setSearchFieldEnabled,
} from '@/search/settings'
import { readVisitCounts } from '@/search/visits'
import type { SearchSettings } from '@/types/search'

const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ close: []; navigate: []; requestOpen: [] }>()
const { t, locale } = useI18n()
const route = useRoute()
const router = useRouter()
const query = ref('')
const input = ref<HTMLInputElement | null>(null)
const dialogElement = ref<HTMLElement | null>(null)
const settingsOpen = ref(false)
const selectedIndex = ref(0)
const popularNames = ref<string[]>([])
const suggestionVersion = ref(0)
const settings = reactive<SearchSettings>(loadSearchSettings())

const pages = computed(() => getSearchablePages(router, (key) => t(key)))
const hasQuery = computed(() => query.value.trim().length > 0)
const searchResults = computed(() =>
  findSearchResults(pages.value, query.value, settings, locale.value, (key) => t(key)),
)

const groups = computed<SearchResultGroup[]>(() => {
  if (hasQuery.value) {
    return searchResults.value.length > 0 ? [{ id: 'results', results: searchResults.value }] : []
  }

  void suggestionVersion.value
  return getSuggestionGroups(
    pages.value,
    readVisitCounts(),
    popularNames.value,
    settings,
    locale.value,
    searchConfig.suggestionsPerSection,
  ).map((group) => ({
    id: group.id,
    results: group.pages.map((page) => ({
      id: `${group.id}:${page.name}`,
      page,
      displayName: getDisplayName(page, settings),
      score: 0,
    })),
  }))
})

const visibleResults = computed(() => groups.value.flatMap((group) => group.results))
const resultsListId = 'search-results-listbox'
const activeDescendantId = computed(() =>
  visibleResults.value.length ? `${resultsListId}-option-${selectedIndex.value}` : undefined,
)
const resultCount = computed(() =>
  hasQuery.value ? searchResults.value.length : visibleResults.value.length,
)

watch(visibleResults, () => {
  selectedIndex.value = 0
})

watch(
  () => props.open,
  async (open) => {
    if (!open) {
      return
    }
    query.value = ''
    settingsOpen.value = false
    suggestionVersion.value += 1
    await nextTick()
    input.value?.focus()
  },
)

function saveSettings() {
  saveSearchSettings(settings)
}

function changeDisplaySetting(key: keyof SearchSettings['display'], enabled: boolean) {
  settings.display[key] = enabled
  saveSettings()
}

function changeSearchSetting(key: keyof SearchSettings['searchIn'], enabled: boolean) {
  if (setSearchFieldEnabled(settings, key, enabled)) {
    saveSettings()
  }
}

function restoreDefaults() {
  Object.assign(settings.display, searchConfig.defaults.display)
  Object.assign(settings.searchIn, searchConfig.defaults.searchIn)
  resetSearchSettings()
}

function changeSelection(direction: -1 | 1) {
  if (visibleResults.value.length === 0) {
    return
  }
  selectedIndex.value =
    (selectedIndex.value + direction + visibleResults.value.length) % visibleResults.value.length
}

function handleInputKeydown(event: KeyboardEvent) {
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    changeSelection(1)
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    changeSelection(-1)
  } else if (event.key === 'Enter') {
    event.preventDefault()
    const result = visibleResults.value[selectedIndex.value]
    if (result) {
      void openResult(result)
    }
  }
}

function handleDialogKeydown(event: KeyboardEvent) {
  if (event.key !== 'Tab') {
    return
  }

  const focusableElements = Array.from(
    dialogElement.value?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ) ?? [],
  ).filter((element) => !element.closest('[hidden], [inert]'))
  const firstElement = focusableElements[0]
  const lastElement = focusableElements[focusableElements.length - 1]

  if (!firstElement || !lastElement) {
    event.preventDefault()
    dialogElement.value?.focus()
    return
  }

  const activeElementIndex = focusableElements.indexOf(document.activeElement as HTMLElement)
  if (event.shiftKey && activeElementIndex <= 0) {
    event.preventDefault()
    lastElement.focus()
  } else if (
    !event.shiftKey &&
    (activeElementIndex === -1 || activeElementIndex === focusableElements.length - 1)
  ) {
    event.preventDefault()
    firstElement.focus()
  }
}

async function openResult(result: SearchResult) {
  const language = getLanguageFromPath(route.path) ?? getLanguageBySlug(fallbackLanguage)!
  const target = localizedRouteTarget(
    router,
    {
      name: result.page.name,
      ...(result.section ? { hash: `#${result.section.id}` } : {}),
    },
    language,
  )
  emit('navigate')
  await router.push(target)
}

function handleGlobalKeydown(event: KeyboardEvent) {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    if (props.open) {
      void nextTick(() => input.value?.focus())
    } else {
      emit('requestOpen')
    }
  } else if (event.key === 'Escape' && props.open) {
    event.preventDefault()
    emit('close')
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleGlobalKeydown)
  void fetchPopularPageNames().then((names) => {
    popularNames.value = names
    suggestionVersion.value += 1
  })
})

onBeforeUnmount(() => window.removeEventListener('keydown', handleGlobalKeydown))
</script>

<template>
  <div
    v-if="props.open"
    ref="dialogElement"
    class="modal modal-open fixed inset-0 z-[100] bg-base-content/40 p-2 sm:p-6"
    role="dialog"
    aria-modal="true"
    :aria-label="t('search.dialogLabel')"
    @click.self="emit('close')"
    @keydown="handleDialogKeydown"
  >
    <div
      class="modal-box flex h-[88dvh] max-h-[88dvh] w-[calc(100vw-1rem)] max-w-[80rem] flex-col overflow-hidden rounded-box border border-base-300 bg-base-100 p-0 text-base-content shadow-2xl sm:h-[85dvh] sm:max-h-[85dvh] sm:w-full"
    >
      <header
        class="flex min-h-14 shrink-0 items-center gap-3 border-b border-base-300 px-4 sm:px-6"
      >
        <MagnifyingGlassIcon class="size-5 shrink-0 text-base-content/50" aria-hidden="true" />
        <input
          ref="input"
          v-model="query"
          type="search"
          role="combobox"
          class="input input-ghost h-14 min-h-0 min-w-0 flex-1 rounded-none px-0 text-lg focus:outline-none sm:text-xl"
          :placeholder="t('search.placeholder')"
          :aria-label="t('search.placeholder')"
          :aria-controls="resultsListId"
          :aria-activedescendant="activeDescendantId"
          aria-autocomplete="list"
          aria-expanded="true"
          autocomplete="off"
          spellcheck="false"
          @keydown="handleInputKeydown"
        />
        <span class="badge badge-ghost shrink-0 text-xs" aria-live="polite">
          {{ t('search.resultCount', resultCount) }}
        </span>
        <button
          type="button"
          class="btn btn-ghost btn-square btn-sm shrink-0"
          :aria-label="t('search.settings')"
          :aria-expanded="settingsOpen"
          @click="settingsOpen = !settingsOpen"
        >
          <Cog6ToothIcon class="size-5" aria-hidden="true" />
        </button>
        <button
          type="button"
          class="btn btn-ghost btn-square btn-sm shrink-0"
          :aria-label="t('search.close')"
          @click="emit('close')"
        >
          <XMarkIcon class="size-5" aria-hidden="true" />
        </button>
      </header>

      <SearchSettingsPanel
        v-if="settingsOpen"
        :settings="settings"
        @display-change="changeDisplaySetting"
        @search-change="changeSearchSetting"
        @reset="restoreDefaults"
      />
      <SearchResultsList
        :listbox-id="resultsListId"
        :groups="groups"
        :query="query"
        :settings="settings"
        :selected-index="selectedIndex"
        :has-query="hasQuery"
        :empty-message="t('search.noResults')"
        @select="openResult"
        @hover="selectedIndex = $event"
      />
    </div>
  </div>
</template>
