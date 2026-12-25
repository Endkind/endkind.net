<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import Icon from '@components/Navbar/Icon.vue'
import type { NavigationDivider } from '@/types/navigation'

defineOptions({ name: 'NavbarDivider' })

const props = defineProps<{ item: NavigationDivider }>()
const { t } = useI18n()
const label = computed(() => (props.item.labelKey ? t(props.item.labelKey) : props.item.label))
</script>

<template>
  <li
    role="separator"
    :aria-label="label ?? t('navbar.navigationDivider')"
    aria-orientation="horizontal"
    :data-navigation-divider="label ? 'labeled' : 'plain'"
  >
    <div
      v-if="label"
      class="divider my-0.5 select-none gap-2 before:flex-[0.35] after:flex-1"
      data-divider-rule
    >
      <Icon v-if="item.icon" :icon="item.icon" class="size-4 shrink-0" />
      <span class="shrink-0 text-xs font-medium text-base-content/70">{{ label }}</span>
    </div>
    <div
      v-else
      class="divider my-0.5 select-none gap-0 before:flex-1 after:flex-1"
      data-divider-rule
    />
  </li>
</template>
