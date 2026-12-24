<script setup lang="ts">
import Icon from '@components/Navbar/Icon.vue'
import type { NavigationDivider } from '@/types/navigation'

defineOptions({ name: 'NavbarDivider' })

defineProps<{ item: NavigationDivider }>()
</script>

<template>
  <li
    role="separator"
    :aria-label="item.label ?? 'Navigation divider'"
    aria-orientation="horizontal"
    :data-navigation-divider="item.label ? 'labeled' : 'plain'"
  >
    <div
      v-if="item.label"
      class="divider my-0.5 select-none gap-2 before:flex-[0.35] after:flex-1"
      data-divider-rule
    >
      <Icon v-if="item.icon" :icon="item.icon" class="size-4 shrink-0" />
      <span class="shrink-0 text-xs font-medium text-base-content/70">{{ item.label }}</span>
    </div>
    <div
      v-else
      class="divider my-0.5 select-none gap-0 before:flex-1 after:flex-1"
      data-divider-rule
    />
  </li>
</template>
