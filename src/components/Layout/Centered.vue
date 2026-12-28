<script setup lang="ts">
import DefaultLayout from '@components/Layout/Default.vue'

defineOptions({ name: 'CenteredLayout' })
</script>

<template>
  <DefaultLayout>
    <div
      class="mx-auto w-full max-w-6xl space-y-8 px-4 py-10 sm:px-6 lg:px-8"
      data-centered-content
    >
      <slot />
    </div>
  </DefaultLayout>
</template>
