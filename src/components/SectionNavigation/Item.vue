<script setup lang="ts">
import { computed, useId } from 'vue'
import { ChevronDownIcon } from '@heroicons/vue/24/outline'
import { useI18n } from 'vue-i18n'
import Icon from '@components/Navbar/Icon.vue'
import type { SectionNavigationEntry } from './types'
import { normalizeSectionId } from './types'

defineOptions({ name: 'SectionNavigationItem' })

const props = defineProps<{
  entry: SectionNavigationEntry
  activeId?: string
  expandedIds: ReadonlySet<string>
}>()

const emit = defineEmits<{ toggle: [id: string]; navigate: [] }>()
const { t } = useI18n()
const childrenId = useId()
const targetId = computed(() => normalizeSectionId(props.entry.id))
const title = computed(() => t(props.entry.titleKey))
const hasChildren = computed(() => Boolean(props.entry.children?.length))
const isExpanded = computed(() => props.expandedIds.has(targetId.value))
const isActive = computed(() => props.activeId === targetId.value)

function containsActiveEntry(entry: SectionNavigationEntry): boolean {
  return (
    normalizeSectionId(entry.id) === props.activeId ||
    Boolean(entry.children?.some(containsActiveEntry))
  )
}

const containsActive = computed(() => containsActiveEntry(props.entry))

function navigateToSection(event: MouseEvent, id: string) {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  ) {
    return
  }

  const target = document.getElementById(id)
  if (!target) {
    return
  }

  event.preventDefault()
  emit('navigate')
  const url = new URL(window.location.href)
  url.hash = id
  window.history.pushState(window.history.state, '', url)
  target.scrollIntoView?.({
    behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    block: 'start',
  })
}
</script>

<template>
  <li
    :data-section-navigation-entry="targetId"
    :data-active-section-group="containsActive ? 'true' : undefined"
    class="min-w-0"
  >
    <div v-if="hasChildren" class="relative flex min-w-0 items-center rounded-lg">
      <a
        :href="`#${targetId}`"
        :aria-current="isActive ? 'location' : undefined"
        :class="[
          'flex min-h-8 min-w-0 flex-1 items-center gap-2 rounded-l-lg px-2.5 py-1 text-sm font-medium transition-colors hover:bg-base-200 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
          { 'text-primary': containsActive },
        ]"
        @click="navigateToSection($event, targetId)"
      >
        <span v-if="entry.icon" class="size-4 shrink-0" data-section-icon>
          <Icon :icon="entry.icon" class="size-full" />
        </span>
        <span class="min-w-0 break-words">{{ title }}</span>
      </a>
      <button
        type="button"
        :aria-label="
          t(isExpanded ? 'common.closeSectionGroup' : 'common.openSectionGroup', {
            title,
          })
        "
        :aria-expanded="isExpanded"
        :aria-controls="childrenId"
        data-section-navigation-toggle
        :class="[
          'flex min-h-8 shrink-0 items-center justify-center rounded-r-lg px-2.5 transition-colors hover:bg-base-200 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
          { 'text-primary': containsActive },
        ]"
        @click.stop="emit('toggle', targetId)"
      >
        <ChevronDownIcon
          :class="['size-4 transition-transform', { 'rotate-180': isExpanded }]"
          aria-hidden="true"
        />
      </button>
      <span
        v-if="isActive"
        class="pointer-events-none absolute inset-x-2.5 bottom-0 h-0.5 rounded-full bg-primary"
        data-active-indicator
        aria-hidden="true"
      />
    </div>
    <a
      v-else
      :href="`#${targetId}`"
      :aria-current="isActive ? 'location' : undefined"
      :class="[
        'relative flex min-h-8 min-w-0 items-center gap-2 rounded-lg px-2.5 py-1 text-sm font-medium transition-colors hover:bg-base-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
        { 'text-primary': isActive },
      ]"
      @click="navigateToSection($event, targetId)"
    >
      <span v-if="entry.icon" class="size-4 shrink-0" data-section-icon>
        <Icon :icon="entry.icon" class="size-full" />
      </span>
      <span class="min-w-0 break-words">{{ title }}</span>
      <span
        v-if="isActive"
        class="pointer-events-none absolute inset-x-2.5 bottom-0 h-0.5 rounded-full bg-primary"
        data-active-indicator
        aria-hidden="true"
      />
    </a>

    <ul
      v-if="hasChildren"
      :id="childrenId"
      class="m-0 ml-3 flex w-auto list-none flex-col gap-0 border-l border-base-300 p-0 pl-2"
      v-show="isExpanded"
    >
      <SectionNavigationItem
        v-for="child in entry.children"
        :key="normalizeSectionId(child.id)"
        :entry="child"
        :active-id="activeId"
        :expanded-ids="expandedIds"
        @toggle="emit('toggle', $event)"
        @navigate="emit('navigate')"
      />
    </ul>
  </li>
</template>
