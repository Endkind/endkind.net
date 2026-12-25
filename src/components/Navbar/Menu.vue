<script setup lang="ts">
import { provide, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import MenuItem from '@components/Navbar/MenuItem.vue'
import { menuDropdownScopeKey } from '@components/Navbar/menuScope'
import type { NavigationItem } from '@/types/navigation'

defineOptions({ name: 'NavbarMenu' })

const props = withDefaults(
  defineProps<{
    items: readonly NavigationItem[]
    desktop?: boolean
    topLevel?: boolean
    closeVersion?: number
    mobileStack?: boolean
    itemIdPrefix?: string
    activeNavigationId?: string
  }>(),
  {
    desktop: false,
    topLevel: false,
    closeVersion: 0,
    mobileStack: false,
    itemIdPrefix: 'root',
  },
)
const { t } = useI18n()

const emit = defineEmits<{
  select: []
  openSubmenu: [item: Extract<NavigationItem, { children: readonly NavigationItem[] }>, id: string]
}>()

const activeDropdownId = ref<string | null>(null)

provide(menuDropdownScopeKey, {
  activeId: activeDropdownId,
  open: (id) => {
    activeDropdownId.value = id
  },
  close: (id) => {
    if (activeDropdownId.value === id) {
      activeDropdownId.value = null
    }
  },
})

function itemId(index: number) {
  return `${props.itemIdPrefix}.${index}`
}
</script>

<template>
  <ul
    :class="[
      'm-0 list-none',
      desktop && topLevel
        ? 'flex items-center gap-1 p-0'
        : desktop
          ? 'flex w-full min-w-0 flex-col gap-0 p-0'
          : 'flex w-full flex-col gap-1 p-0',
    ]"
    :data-menu-list="topLevel ? 'primary' : 'submenu'"
    :aria-label="props.topLevel ? t('navbar.menuItems', props.items.length) : undefined"
  >
    <MenuItem
      v-for="(item, index) in props.items"
      :key="itemId(index)"
      :item="item"
      :item-id="itemId(index)"
      :desktop="props.desktop"
      :top-level="props.topLevel"
      :close-version="props.closeVersion"
      :mobile-stack="props.mobileStack"
      :active-navigation-id="props.activeNavigationId"
      @select="emit('select')"
      @open-submenu="(group, id) => emit('openSubmenu', group, id)"
    />
  </ul>
</template>
