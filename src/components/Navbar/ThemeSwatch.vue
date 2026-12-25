<script setup lang="ts">
import type { ThemeName } from '@config/theme'

defineProps<{ theme: ThemeName }>()
</script>

<template>
  <span
    :data-theme="theme"
    class="grid size-5 shrink-0 grid-cols-2 grid-rows-2 place-content-center gap-0.5 rounded-md border border-base-content/20 bg-base-100 p-[3px]"
    aria-hidden="true"
  >
    <span class="size-1.5 rounded-full bg-primary" />
    <span class="size-1.5 rounded-full bg-secondary" />
    <span class="size-1.5 rounded-full bg-accent" />
    <span class="size-1.5 rounded-full bg-neutral" />
  </span>
</template>
