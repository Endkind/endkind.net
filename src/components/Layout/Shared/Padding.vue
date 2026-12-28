<script setup lang="ts">
defineOptions({ name: 'LayoutPadding' })
</script>

<template>
  <div class="layout-padding p-4 sm:p-6 lg:p-8">
    <slot />
  </div>
</template>
