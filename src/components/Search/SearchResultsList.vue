<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import SearchHighlightedText from '@components/Search/SearchHighlightedText.vue'
import SearchResultIcon from '@components/Search/SearchResultIcon.vue'
import type { SearchResult, SearchResultGroup } from '@/search'
import type { SearchSettings } from '@/types/search'

const props = defineProps<{
  listboxId: string
  groups: SearchResultGroup[]
  query: string
  settings: SearchSettings
  selectedIndex: number
  hasQuery: boolean
  emptyMessage: string
}>()
const emit = defineEmits<{
  select: [result: SearchResult]
  hover: [index: number]
}>()
const { t } = useI18n()
const resultsList = ref<HTMLElement | null>(null)

function getResultIndex(groupIndex: number, resultIndex: number) {
  return props.groups
    .slice(0, groupIndex)
    .reduce((count, group) => count + group.results.length, resultIndex)
}

function isDisplayedNameSearchable(result: SearchResult) {
  return props.settings.display.preferTitle && result.page.title
    ? props.settings.searchIn.title
    : props.settings.searchIn.name
}

watch(
  () => [props.groups, props.selectedIndex],
  async () => {
    await nextTick()
    resultsList.value
      ?.querySelector<HTMLElement>(`[data-result-index="${props.selectedIndex}"]`)
      ?.scrollIntoView?.({ block: 'nearest' })
  },
  { flush: 'post' },
)
</script>

<template>
  <div ref="resultsList" class="min-h-0 flex-1 overflow-y-auto px-3 py-3 sm:px-5">
    <div :id="props.listboxId" role="listbox" :aria-label="t('search.results')">
      <template v-for="(group, groupIndex) in props.groups" :key="group.id">
        <div
          role="group"
          :aria-label="
            group.id !== 'results'
              ? t(group.id === 'personal' ? 'search.personal' : 'search.popular')
              : undefined
          "
        >
          <h2
            v-if="group.id !== 'results'"
            aria-hidden="true"
            class="px-3 pb-2 pt-3 text-xs font-semibold uppercase tracking-wide text-base-content/50"
          >
            {{ t(group.id === 'personal' ? 'search.personal' : 'search.popular') }}
          </h2>
          <button
            v-for="(result, resultIndex) in group.results"
            :key="result.id"
            :id="`${props.listboxId}-option-${getResultIndex(groupIndex, resultIndex)}`"
            type="button"
            role="option"
            :aria-selected="props.selectedIndex === getResultIndex(groupIndex, resultIndex)"
            :data-result-index="getResultIndex(groupIndex, resultIndex)"
            tabindex="-1"
            class="grid min-h-12 w-full grid-cols-[2rem_minmax(0,1fr)] items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors"
            :class="[
              props.settings.display.path
                ? 'sm:grid-cols-[2rem_minmax(0,1fr)_minmax(5rem,30%)]'
                : '',
              props.selectedIndex === getResultIndex(groupIndex, resultIndex)
                ? 'bg-neutral text-neutral-content'
                : 'hover:bg-base-200',
            ]"
            @mouseenter="emit('hover', getResultIndex(groupIndex, resultIndex))"
            @click="emit('select', result)"
          >
            <SearchResultIcon :icon="result.page.icon" :favicon="result.page.favicon" />
            <span class="min-w-0">
              <span
                v-if="result.section"
                class="block truncate text-xs"
                :class="
                  props.selectedIndex === getResultIndex(groupIndex, resultIndex)
                    ? 'text-neutral-content/70'
                    : 'text-base-content/55'
                "
              >
                <SearchHighlightedText
                  :text="result.displayName"
                  :query="props.query"
                  :active="isDisplayedNameSearchable(result)"
                />
              </span>
              <span class="block truncate text-sm font-medium sm:text-base">
                <SearchHighlightedText
                  :text="result.sectionTitle ?? result.displayName"
                  :query="props.query"
                  :active="
                    result.section
                      ? props.settings.searchIn.sections
                      : isDisplayedNameSearchable(result)
                  "
                />
              </span>
              <span
                v-if="props.settings.display.tags && result.page.tags.length"
                class="mt-1 flex flex-wrap gap-1"
              >
                <span
                  v-for="tag in result.page.tags"
                  :key="tag"
                  class="badge badge-sm border-0 bg-base-200/70 text-[0.65rem]"
                  :class="
                    props.selectedIndex === getResultIndex(groupIndex, resultIndex)
                      ? 'bg-neutral-content/15 text-neutral-content/75'
                      : 'text-base-content/60'
                  "
                >
                  <SearchHighlightedText
                    :text="tag"
                    :query="props.query"
                    :active="props.settings.searchIn.tags"
                  />
                </span>
              </span>
              <span
                v-if="props.settings.display.path"
                class="col-start-2 block truncate font-mono text-[0.65rem] sm:hidden"
                :class="
                  props.selectedIndex === getResultIndex(groupIndex, resultIndex)
                    ? 'text-neutral-content/60'
                    : 'text-base-content/40'
                "
                >{{ result.page.path }}{{ result.section ? `#${result.section.id}` : '' }}</span
              >
            </span>
            <span
              v-if="props.settings.display.path"
              class="hidden truncate text-right font-mono text-xs sm:block"
              :class="
                props.selectedIndex === getResultIndex(groupIndex, resultIndex)
                  ? 'text-neutral-content/60'
                  : 'text-base-content/40'
              "
              >{{ result.page.path }}{{ result.section ? `#${result.section.id}` : '' }}</span
            >
          </button>
        </div>
      </template>
    </div>
    <p
      v-if="props.hasQuery && props.groups.length === 0"
      role="status"
      class="px-3 py-8 text-center text-sm text-base-content/60"
    >
      {{ props.emptyMessage }}
    </p>
  </div>
</template>
