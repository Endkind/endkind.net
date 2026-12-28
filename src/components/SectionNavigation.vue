<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import Divider from '@components/Navbar/Divider.vue'
import SectionNavigationItem from '@components/SectionNavigation/Item.vue'
import type {
  SectionNavigationEntry,
  SectionNavigationGroup,
} from '@components/SectionNavigation/types'
import { normalizeSectionId } from '@components/SectionNavigation/types'

defineOptions({ name: 'SectionNavigation' })

const props = defineProps<{
  groups: readonly SectionNavigationGroup[]
}>()

const activeId = ref<string>()
const manuallyExpandedIds = ref<ReadonlySet<string>>(new Set())
const automaticallyExpandedIds = ref<ReadonlySet<string>>(new Set())
const isNavigatingFromSectionLink = ref(false)
const expandedIds = computed(
  () => new Set([...manuallyExpandedIds.value, ...automaticallyExpandedIds.value]),
)
const divider = { type: 'divider' } as const
const { t } = useI18n()
let navigationScrollTimeout: ReturnType<typeof setTimeout> | undefined

function findAncestors(
  groups: readonly SectionNavigationGroup[],
  targetId: string,
  ancestors: string[] = [],
): string[] | undefined {
  for (const group of groups) {
    for (const entry of group.entries) {
      const id = normalizeSectionId(entry.id)
      if (id === targetId) {
        return ancestors
      }

      const nestedAncestors = entry.children
        ? findEntryAncestors(entry.children, targetId, [...ancestors, id])
        : undefined
      if (nestedAncestors) {
        return nestedAncestors
      }
    }
  }

  return undefined
}

function findEntryAncestors(
  entries: readonly SectionNavigationEntry[],
  targetId: string,
  ancestors: string[],
): string[] | undefined {
  for (const entry of entries) {
    const id = normalizeSectionId(entry.id)
    if (id === targetId) {
      return ancestors
    }

    const nestedAncestors = entry.children
      ? findEntryAncestors(entry.children, targetId, [...ancestors, id])
      : undefined
    if (nestedAncestors) {
      return nestedAncestors
    }
  }

  return undefined
}

function setActiveSection(id: string) {
  if (activeId.value === id) {
    return
  }

  activeId.value = id
  manuallyExpandedIds.value = new Set()
  const ancestors = findAncestors(props.groups, id)
  automaticallyExpandedIds.value = isNavigatingFromSectionLink.value
    ? new Set()
    : new Set(ancestors ?? [])
}

function toggleSection(id: string) {
  const updatedManualIds = new Set(manuallyExpandedIds.value)
  const updatedAutomaticIds = new Set(automaticallyExpandedIds.value)
  if (expandedIds.value.has(id)) {
    updatedManualIds.delete(id)
    updatedAutomaticIds.delete(id)
  } else {
    updatedManualIds.add(id)
  }
  manuallyExpandedIds.value = updatedManualIds
  automaticallyExpandedIds.value = updatedAutomaticIds
}

function updateActiveSection() {
  const entries = props.groups.flatMap((group) => flattenEntries(group.entries))
  const threshold = Math.min(160, window.innerHeight * 0.35)
  let currentId: string | undefined

  for (const entry of entries) {
    const target = document.getElementById(normalizeSectionId(entry.id))
    if (target && target.getBoundingClientRect().top <= threshold) {
      currentId = normalizeSectionId(entry.id)
    }
  }

  const firstAvailableId = entries.find((entry) =>
    document.getElementById(normalizeSectionId(entry.id)),
  )
  setActiveSection(currentId ?? (firstAvailableId ? normalizeSectionId(firstAvailableId.id) : ''))
}

function finishSectionNavigation() {
  isNavigatingFromSectionLink.value = false
  if (navigationScrollTimeout) {
    clearTimeout(navigationScrollTimeout)
    navigationScrollTimeout = undefined
  }
}

function handleScroll() {
  updateActiveSection()
  if (!isNavigatingFromSectionLink.value) {
    return
  }

  if (navigationScrollTimeout) {
    clearTimeout(navigationScrollTimeout)
  }
  navigationScrollTimeout = setTimeout(finishSectionNavigation, 150)
}

function startSectionNavigation() {
  isNavigatingFromSectionLink.value = true
  if (navigationScrollTimeout) {
    clearTimeout(navigationScrollTimeout)
  }
  navigationScrollTimeout = setTimeout(finishSectionNavigation, 150)
}

function flattenEntries(entries: readonly SectionNavigationEntry[]): SectionNavigationEntry[] {
  return entries.flatMap((entry) => [
    entry,
    ...(entry.children ? flattenEntries(entry.children) : []),
  ])
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll, { passive: true })
  window.addEventListener('resize', updateActiveSection)
  updateActiveSection()
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', handleScroll)
  window.removeEventListener('resize', updateActiveSection)
  finishSectionNavigation()
})
</script>

<template>
  <nav :aria-label="t('common.tableOfContents')" data-section-navigation>
    <ul class="m-0 list-none p-0">
      <template v-for="(group, index) in groups" :key="group.titleKey">
        <li :data-section-navigation-group="group.titleKey" class="min-w-0">
          <h3 class="card-title px-2.5 pb-1 pt-3 text-base first:pt-0">
            {{ t(group.titleKey) }}
          </h3>
          <ul class="m-0 flex list-none flex-col gap-0 p-0">
            <SectionNavigationItem
              v-for="entry in group.entries"
              :key="normalizeSectionId(entry.id)"
              :entry="entry"
              :active-id="activeId"
              :expanded-ids="expandedIds"
              @toggle="toggleSection"
              @navigate="startSectionNavigation"
            />
          </ul>
        </li>
        <Divider v-if="index < groups.length - 1" :item="divider" />
      </template>
    </ul>
  </nav>
</template>
