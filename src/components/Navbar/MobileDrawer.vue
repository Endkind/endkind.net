<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { ChevronLeftIcon } from '@heroicons/vue/24/outline'
import { useRoute, useRouter } from 'vue-router'
import Menu from '@components/Navbar/Menu.vue'
import SearchTrigger from '@components/Search/SearchTrigger.vue'
import { matchesNavigationPath } from '@components/Navbar/routeMatcher'
import type { LinkedNavigationGroup, NavigationGroup, NavigationItem } from '@/types/navigation'

const props = defineProps<{
  drawerId: string
  items: readonly NavigationItem[]
  closeVersion: number
  open: boolean
  autoOpenActiveMenu: boolean
}>()

const emit = defineEmits<{ close: []; select: []; openSearch: [] }>()
interface MenuView {
  items: readonly NavigationItem[]
  label: string
  focusId: string
}

const route = useRoute()
const router = useRouter()
const { t } = useI18n()
const menuStack = ref<MenuView[]>([])
const backButton = ref<HTMLButtonElement | null>(null)
const drawerPanel = ref<HTMLElement | null>(null)
const currentItems = computed(
  () => menuStack.value[menuStack.value.length - 1]?.items ?? props.items,
)
const currentPrefix = computed(() => menuStack.value[menuStack.value.length - 1]?.focusId ?? 'root')

function displayLabel(item: NavigationItem) {
  return 'labelKey' in item && item.labelKey
    ? t(item.labelKey)
    : 'label' in item
      ? (item.label ?? '')
      : ''
}

function itemMatchesRoute(item: NavigationItem): boolean {
  if ('type' in item || 'href' in item || !('to' in item) || item.to === undefined) {
    return false
  }

  return matchesNavigationPath(router, item.to, route.path)
}

function findActiveMenuPath(
  items: readonly NavigationItem[],
  prefix = 'root',
  ancestors: MenuView[] = [],
): MenuView[] | null {
  for (const [index, item] of items.entries()) {
    if ('type' in item || 'href' in item) {
      continue
    }

    if (itemMatchesRoute(item)) {
      return ancestors
    }

    if ('children' in item && item.children !== undefined) {
      const activePath = findActiveMenuPath(item.children, `${prefix}.${index}`, [
        ...ancestors,
        { items: item.children, label: displayLabel(item), focusId: `${prefix}.${index}` },
      ])
      if (activePath) {
        return activePath
      }
    }
  }

  return null
}

watch(
  () => props.open,
  (open) => {
    if (!open) {
      menuStack.value = []
      return
    }

    menuStack.value = props.autoOpenActiveMenu ? (findActiveMenuPath(props.items) ?? []) : []
  },
)

async function openSubmenu(item: NavigationGroup | LinkedNavigationGroup, focusId: string) {
  menuStack.value = [
    ...menuStack.value,
    { items: item.children, label: displayLabel(item), focusId },
  ]
  await nextTick()
  backButton.value?.focus()
}

async function goBack() {
  if (menuStack.value.length === 0) {
    return
  }

  const previousView = menuStack.value[menuStack.value.length - 1]
  menuStack.value = menuStack.value.slice(0, -1)
  await nextTick()

  const previousTrigger = Array.from(
    drawerPanel.value?.querySelectorAll<HTMLElement>('[data-navigation-id]') ?? [],
  ).find((element) => element.dataset.navigationId === previousView?.focusId)
  previousTrigger?.querySelector<HTMLElement>('[data-navigation-toggle]')?.focus()
}
</script>

<template>
  <div :id="`${props.drawerId}-side`" class="drawer-side z-50">
    <label
      :for="props.drawerId"
      class="drawer-overlay"
      :aria-label="t('navbar.closeNavigation')"
      @click.prevent="emit('close')"
    />
    <aside
      ref="drawerPanel"
      class="min-h-full w-80 max-w-[85vw] bg-base-100 p-4 text-base-content"
      :aria-label="t('navbar.mobileNavigation')"
      :data-navigation-view-depth="menuStack.length"
    >
      <SearchTrigger mobile class="mb-2" @open="emit('openSearch')" />
      <div class="divider my-2" aria-hidden="true" />
      <template v-if="menuStack.length > 0">
        <button
          ref="backButton"
          type="button"
          data-navigation-back
          :aria-label="
            t('navbar.backFrom', {
              label: menuStack[menuStack.length - 1]?.label ?? t('navbar.submenu'),
            })
          "
          class="btn btn-ghost mb-2 min-h-12 w-full justify-start gap-2 px-2 text-sm font-normal"
          @click="goBack"
        >
          <ChevronLeftIcon class="size-4" aria-hidden="true" />
          <span>{{ t('common.back') }}</span>
        </button>
        <div class="divider my-2" aria-hidden="true" />
      </template>

      <Menu
        :items="currentItems"
        :close-version="props.closeVersion"
        :mobile-stack="true"
        :item-id-prefix="currentPrefix"
        @select="emit('select')"
        @open-submenu="openSubmenu"
      />
    </aside>
  </div>
</template>
