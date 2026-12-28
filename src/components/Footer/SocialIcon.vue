<script setup lang="ts">
import { computed } from 'vue'
import SimpleIcon from '@components/SimpleIcon.vue'
import type { IconProviders, IconVariant } from '@/types/icon'

const props = withDefaults(
  defineProps<{
    icon: IconVariant<keyof IconProviders>
    size?: number | string
  }>(),
  { size: 24 },
)

const cssSize = computed(() => (typeof props.size === 'number' ? `${props.size}px` : props.size))
const heroicon = computed(() => ('heroicon' in props.icon ? props.icon.heroicon : undefined))
const simpleIcon = computed(() => ('simpleIcon' in props.icon ? props.icon.simpleIcon : undefined))
const image = computed(() => {
  if ('localImage' in props.icon) {
    return props.icon.localImage
  }
  if ('externalImage' in props.icon) {
    return props.icon.externalImage
  }
  return undefined
})
</script>

<template>
  <component
    :is="heroicon"
    v-if="heroicon"
    :style="{ width: cssSize, height: cssSize }"
    aria-hidden="true"
  />
  <SimpleIcon v-else-if="simpleIcon" :icon="simpleIcon" :size="size" aria-hidden="true" />
  <img
    v-else-if="image"
    :src="image.src"
    :alt="image.alt ?? ''"
    :style="{ width: cssSize, height: cssSize }"
    class="object-contain"
    aria-hidden="true"
  />
</template>
