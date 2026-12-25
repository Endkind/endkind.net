<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import Divider from '@components/Navbar/Divider.vue'
import Dropdown from '@components/Navbar/Dropdown.vue'
import Icon from '@components/Navbar/Icon.vue'
import { resolveNavigationTarget } from '@components/Navbar/routeMatcher'
import { fallbackLanguage, getLanguageBySlug } from '@config/language'
import { getLanguageFromPath, localizedRouteTarget } from '@/router/language'
import type { ExternalNavigationItem, NavigationDivider, NavigationItem } from '@/types/navigation'

const props = withDefaults(
  defineProps<{
    item: NavigationItem
    itemId: string
    desktop?: boolean
    topLevel?: boolean
    closeVersion?: number
    mobileStack?: boolean
    activeNavigationId?: string
  }>(),
  {
    desktop: false,
    topLevel: false,
    closeVersion: 0,
    mobileStack: false,
  },
)

const emit = defineEmits<{
  select: []
  openSubmenu: [item: Extract<NavigationItem, { children: readonly NavigationItem[] }>, id: string]
}>()
const router = useRouter()
const route = useRoute()
const { t } = useI18n()
const currentLanguage = computed(
  () => getLanguageFromPath(route.path) ?? getLanguageBySlug(fallbackLanguage)!,
)

function displayLabel(item: NavigationItem) {
  if ('labelKey' in item && item.labelKey) {
    return t(item.labelKey)
  }
  return 'label' in item ? (item.label ?? '') : ''
}

function getTarget(item: NavigationItem) {
  return 'to' in item && item.to
    ? localizedRouteTarget(router, item.to, currentLanguage.value)
    : undefined
}

function isDivider(item: NavigationItem): item is NavigationDivider {
  return 'type' in item && item.type === 'divider'
}

function isGroup(
  item: NavigationItem,
): item is Extract<NavigationItem, { children: readonly NavigationItem[] }> {
  return !isDivider(item) && 'children' in item
}

function isExternal(item: NavigationItem): item is ExternalNavigationItem {
  return !isDivider(item) && 'href' in item && item.href !== undefined
}

function hasAvailableDestination(item: NavigationItem): boolean {
  return (
    getTarget(item) !== undefined && resolveNavigationTarget(router, getTarget(item)!) !== undefined
  )
}

function navigateAndClose(navigate: (event?: MouseEvent) => unknown, event: MouseEvent) {
  void navigate(event)
  emit('select')
}
</script>

<template>
  <Divider v-if="isDivider(props.item)" :item="props.item" />
  <Dropdown
    v-else-if="isGroup(props.item)"
    :item="props.item"
    :item-id="props.itemId"
    :desktop="props.desktop"
    :top-level="props.topLevel"
    :close-version="props.closeVersion"
    :mobile-stack="props.mobileStack"
    :active-navigation-id="props.activeNavigationId"
    @select="emit('select')"
    @open-submenu="(group, id) => emit('openSubmenu', group, id)"
  />
  <li
    v-else-if="isExternal(props.item)"
    :data-navigation-id="props.itemId"
    :class="['relative min-w-0', desktop && !topLevel ? 'w-full' : '']"
  >
    <a
      :href="props.item.href"
      :target="props.item.target"
      :rel="props.item.target === '_blank' ? 'noopener noreferrer' : undefined"
      :class="[
        'flex min-w-0 items-center gap-2 rounded-lg text-sm font-medium transition-colors hover:bg-base-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
        desktop ? 'min-h-8 px-2.5 py-1' : 'min-h-12 px-3 py-2',
      ]"
      @click="emit('select')"
    >
      <Icon
        v-if="props.item.icon"
        :icon="props.item.icon"
        :class="desktop ? 'size-4 shrink-0' : 'size-5 shrink-0'"
      />
      <span class="min-w-0 break-words">{{ displayLabel(props.item) }}</span>
    </a>
    <span
      v-if="desktop && topLevel && props.activeNavigationId === props.itemId"
      class="pointer-events-none absolute inset-x-0 -bottom-2 h-0.5 rounded-full bg-primary"
      data-active-indicator
      aria-hidden="true"
    />
  </li>
  <li
    v-else-if="'to' in props.item && props.item.to !== undefined"
    :data-navigation-id="props.itemId"
    :class="['relative min-w-0', desktop && !topLevel ? 'w-full' : '']"
  >
    <RouterLink
      v-if="hasAvailableDestination(props.item)"
      :to="getTarget(props.item)!"
      custom
      v-slot="{ href, navigate, isActive }"
    >
      <a
        :href="href"
        :aria-current="isActive ? 'page' : undefined"
        :class="[
          'flex min-w-0 items-center gap-2 rounded-lg text-sm font-medium transition-colors hover:bg-base-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
          desktop ? 'min-h-8 px-2.5 py-1' : 'min-h-12 px-3 py-2',
          { 'menu-active text-primary': isActive },
        ]"
        @click="navigateAndClose(navigate, $event)"
      >
        <Icon
          v-if="props.item.icon"
          :icon="props.item.icon"
          :class="desktop ? 'size-4 shrink-0' : 'size-5 shrink-0'"
        />
        <span class="min-w-0 break-words">{{ displayLabel(props.item) }}</span>
      </a>
    </RouterLink>
    <span
      v-else
      aria-disabled="true"
      :class="[
        'flex min-w-0 items-center gap-2 rounded-lg text-sm font-medium text-base-content/60',
        desktop ? 'min-h-8 px-2.5 py-1' : 'min-h-12 px-3 py-2',
      ]"
    >
      <Icon
        v-if="props.item.icon"
        :icon="props.item.icon"
        :class="desktop ? 'size-4 shrink-0' : 'size-5 shrink-0'"
      />
      <span class="min-w-0 break-words">{{ displayLabel(props.item) }}</span>
    </span>
    <span
      v-if="desktop && topLevel && props.activeNavigationId === props.itemId"
      class="pointer-events-none absolute inset-x-0 -bottom-2 h-0.5 rounded-full bg-primary"
      data-active-indicator
      aria-hidden="true"
    />
  </li>
</template>
