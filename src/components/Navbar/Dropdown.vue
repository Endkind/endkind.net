<script setup lang="ts">
import { computed, inject, onBeforeUnmount, ref, useId, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { ChevronDownIcon, ChevronRightIcon } from '@heroicons/vue/24/outline'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import Icon from '@components/Navbar/Icon.vue'
import Menu from '@components/Navbar/Menu.vue'
import { menuDropdownScopeKey } from '@components/Navbar/menuScope'
import { matchesNavigationPath, resolveNavigationTarget } from '@components/Navbar/routeMatcher'
import { announceDropdownOpen } from '@/composables/dropdownEvents'
import { fallbackLanguage, getLanguageBySlug } from '@config/language'
import { getLanguageFromPath, localizedRouteTarget } from '@/router/language'
import type { LinkedNavigationGroup, NavigationGroup, NavigationItem } from '@/types/navigation'

defineOptions({ name: 'NavbarDropdown' })

const props = withDefaults(
  defineProps<{
    item: NavigationGroup | LinkedNavigationGroup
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
  openSubmenu: [item: NavigationGroup | LinkedNavigationGroup, id: string]
}>()
const route = useRoute()
const router = useRouter()
const { t } = useI18n()
const currentLanguage = computed(
  () => getLanguageFromPath(route.path) ?? getLanguageBySlug(fallbackLanguage)!,
)
const displayLabel = computed(() =>
  props.item.labelKey ? t(props.item.labelKey) : props.item.label,
)
const itemTarget = computed(() =>
  hasDestination(props.item)
    ? localizedRouteTarget(router, props.item.to, currentLanguage.value)
    : undefined,
)
const menuScope = inject(menuDropdownScopeKey)!

const isOpen = computed(() => menuScope.activeId.value === props.itemId)
const suppressHover = ref(false)
const menuId = useId()
let openedByHover = false
let closeTimer: ReturnType<typeof setTimeout> | undefined

watch(
  () => props.closeVersion,
  () => {
    clearCloseTimer()

    if (isOpen.value) {
      menuScope.close(props.itemId)
      openedByHover = false
      suppressHover.value = true
    }
  },
)

onBeforeUnmount(clearCloseTimer)

function clearCloseTimer() {
  if (closeTimer !== undefined) {
    clearTimeout(closeTimer)
    closeTimer = undefined
  }
}

function hasDestination(
  item: NavigationGroup | LinkedNavigationGroup,
): item is LinkedNavigationGroup {
  return 'to' in item && item.to !== undefined
}

function hasAvailableDestination(
  item: NavigationGroup | LinkedNavigationGroup,
): item is LinkedNavigationGroup {
  if (!hasDestination(item)) {
    return false
  }

  return (
    resolveNavigationTarget(
      router,
      localizedRouteTarget(router, item.to, currentLanguage.value),
    ) !== undefined
  )
}

function isNavigationGroup(item: NavigationItem): item is NavigationGroup | LinkedNavigationGroup {
  return 'children' in item && item.children !== undefined
}

function isItemActive(item: NavigationGroup | LinkedNavigationGroup): boolean {
  return (
    (hasDestination(item) && matchesNavigationPath(router, item.to, route.path)) ||
    item.children.some((child) => {
      if ('type' in child && child.type === 'divider') {
        return false
      }

      if (isNavigationGroup(child)) {
        return isItemActive(child)
      }

      if ('type' in child) {
        return false
      }

      if ('href' in child) {
        return false
      }

      return (
        'to' in child &&
        child.to !== undefined &&
        matchesNavigationPath(router, child.to, route.path)
      )
    })
  )
}

function toggleMenu() {
  clearCloseTimer()

  if (props.mobileStack && !props.desktop) {
    emit('openSubmenu', props.item, props.itemId)
    return
  }

  if (isOpen.value) {
    menuScope.close(props.itemId)
    openedByHover = false
    suppressHover.value = true
    return
  }

  menuScope.open(props.itemId)
  announceDropdownOpen('navigation')
  openedByHover = false
  suppressHover.value = false
}

function openOnPointerEnter(event: PointerEvent) {
  clearCloseTimer()

  if (!props.desktop || event.pointerType === 'touch' || suppressHover.value) {
    return
  }

  menuScope.open(props.itemId)
  announceDropdownOpen('navigation')
  openedByHover = true
}

function closeOnPointerLeave(event: PointerEvent) {
  const currentTarget = event.currentTarget
  if (event.relatedTarget instanceof Node && currentTarget instanceof Node) {
    if (currentTarget.contains(event.relatedTarget)) {
      return
    }
  }

  if (suppressHover.value) {
    suppressHover.value = false
    return
  }

  if (!openedByHover) {
    return
  }

  clearCloseTimer()
  closeTimer = setTimeout(() => {
    menuScope.close(props.itemId)
    openedByHover = false
    closeTimer = undefined
  }, 220)
}

function toggleLabel() {
  return t(isOpen.value ? 'navbar.closeMenu' : 'navbar.openMenu', { label: displayLabel.value })
}

function navigateAndClose(navigate: (event?: MouseEvent) => unknown, event: MouseEvent) {
  void navigate(event)
  emit('select')
}
</script>

<template>
  <li
    data-navigation-entry
    :data-navigation-id="props.itemId"
    :data-active-route="
      desktop && topLevel && props.activeNavigationId === props.itemId ? 'true' : undefined
    "
    :class="['relative min-w-0', desktop ? (topLevel ? 'w-max' : 'w-full') : 'w-full']"
    @pointerenter="openOnPointerEnter"
    @pointerleave="closeOnPointerLeave"
  >
    <div
      v-if="hasAvailableDestination(props.item)"
      data-split-navigation
      :class="[
        'inline-flex min-w-0 rounded-lg',
        desktop ? (topLevel ? 'w-max' : 'flex w-full') : 'flex w-full',
      ]"
    >
      <RouterLink :to="itemTarget!" custom v-slot="{ href, navigate, isExactActive }">
        <a
          :href="href"
          :aria-current="isExactActive ? 'page' : undefined"
          :class="[
            'flex min-w-0 items-center gap-2 rounded-l-lg text-sm font-medium transition-colors hover:bg-base-200 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
            desktop
              ? topLevel
                ? 'min-h-8 px-2.5 py-1'
                : 'min-h-8 flex-1 px-2.5 py-1'
              : 'min-h-12 flex-1 px-3 py-2',
            { 'text-primary': isItemActive(props.item) },
          ]"
          @click="navigateAndClose(navigate, $event)"
        >
          <Icon
            v-if="props.item.icon"
            :icon="props.item.icon"
            :class="desktop ? 'size-4 shrink-0' : 'size-5 shrink-0'"
          />
          <span class="min-w-0 break-words">{{ displayLabel }}</span>
        </a>
      </RouterLink>
      <button
        type="button"
        :aria-label="toggleLabel()"
        :aria-expanded="isOpen"
        :aria-controls="mobileStack && !desktop ? undefined : menuId"
        data-navigation-toggle
        :data-submenu-arrow="mobileStack && !desktop ? 'right' : 'down'"
        :class="[
          'flex shrink-0 items-center justify-center rounded-r-lg px-2.5 transition-colors hover:bg-base-200 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
          desktop ? 'min-h-8' : 'min-h-12 min-w-12',
          { 'text-primary': isItemActive(props.item) },
        ]"
        @click.stop="toggleMenu"
      >
        <component
          :is="(desktop && !topLevel) || mobileStack ? ChevronRightIcon : ChevronDownIcon"
          :class="['size-4 transition-transform', { 'rotate-180': isOpen && desktop && topLevel }]"
          aria-hidden="true"
        />
      </button>
    </div>

    <button
      v-else
      type="button"
      :aria-label="toggleLabel()"
      :aria-expanded="isOpen"
      :aria-controls="mobileStack && !desktop ? undefined : menuId"
      data-navigation-toggle
      :data-submenu-arrow="mobileStack && !desktop ? 'right' : 'down'"
      :class="[
        'flex min-w-0 items-center justify-between gap-3 rounded-lg text-sm font-medium transition-colors hover:bg-base-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
        desktop
          ? topLevel
            ? 'min-h-8 px-2.5 py-1'
            : 'min-h-8 w-full px-2.5 py-1'
          : 'min-h-12 w-full px-3 py-2',
        { 'menu-active text-primary': isItemActive(props.item) },
      ]"
      @click.stop="toggleMenu"
    >
      <span class="flex min-w-0 flex-1 items-center gap-2 text-left">
        <Icon
          v-if="props.item.icon"
          :icon="props.item.icon"
          :class="desktop ? 'size-4 shrink-0' : 'size-5 shrink-0'"
        />
        <span class="min-w-0 break-words">{{ displayLabel }}</span>
      </span>
      <component
        :is="(desktop && !topLevel) || mobileStack ? ChevronRightIcon : ChevronDownIcon"
        :class="[
          'size-4 shrink-0 transition-transform',
          { 'rotate-180': isOpen && (!desktop || topLevel) },
        ]"
        aria-hidden="true"
      />
    </button>

    <span
      v-if="desktop && topLevel && props.activeNavigationId === props.itemId"
      class="pointer-events-none absolute inset-x-0 -bottom-2 h-0.5 rounded-full bg-primary"
      data-active-indicator
      aria-hidden="true"
    />

    <div
      v-if="isOpen && !(mobileStack && !desktop)"
      :id="menuId"
      data-menu-bridge
      :class="[
        desktop
          ? topLevel
            ? 'absolute left-0 top-full z-50 w-max min-w-full max-w-[calc(100vw-2rem)] pt-1'
            : 'absolute left-full top-0 z-50 w-max max-w-[calc(100vw-2rem)] pl-1'
          : 'w-full pl-4 pt-1',
      ]"
    >
      <div
        :class="[
          'rounded-box border border-base-300 bg-base-100 shadow-lg',
          desktop ? 'w-max min-w-[13rem] max-w-full p-1' : 'w-full p-2',
        ]"
      >
        <Menu
          :items="props.item.children"
          :desktop="props.desktop"
          :close-version="props.closeVersion"
          :item-id-prefix="props.itemId"
          :mobile-stack="props.mobileStack"
          @select="emit('select')"
          @open-submenu="(group, id) => emit('openSubmenu', group, id)"
        />
      </div>
    </div>
  </li>
</template>
