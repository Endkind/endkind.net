<script setup lang="ts">
import type { SimpleIcon as SimpleIconData } from 'simple-icons'

withDefaults(
  defineProps<{
    icon: Pick<SimpleIconData, 'title' | 'path'> & Partial<Pick<SimpleIconData, 'hex'>>
    size?: number | string
    color?: string
  }>(),
  {
    size: 24,
    color: 'currentColor',
  },
)
</script>

<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    :fill="color"
    role="img"
    :aria-label="icon.title"
    focusable="false"
  >
    <path :d="icon.path" />
  </svg>
</template>
