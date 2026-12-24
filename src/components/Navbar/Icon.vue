<script setup lang="ts">
import { computed } from 'vue'
import SimpleIcon from '@components/SimpleIcon.vue'
import type { NavigationIcon } from '@/types/navigation'

defineOptions({ name: 'NavbarIcon' })

const props = defineProps<{ icon: NavigationIcon }>()

const isSimpleIcon = computed(() => 'simpleIcon' in props.icon)
const heroicon = computed(() => ('heroicon' in props.icon ? props.icon.heroicon : null))
const simpleIcon = computed(() => ('simpleIcon' in props.icon ? props.icon.simpleIcon : null))
</script>

<template>
  <SimpleIcon v-if="isSimpleIcon && simpleIcon" :icon="simpleIcon" :size="20" aria-hidden="true" />
  <component v-else :is="heroicon" aria-hidden="true" />
</template>
