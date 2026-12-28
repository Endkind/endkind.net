<script setup lang="ts">
import DefaultLayout from '@components/Layout/Default.vue'
import Padding from '@components/Layout/Shared/Padding.vue'

defineOptions({ name: 'PaddedLayout' })
</script>

<template>
  <DefaultLayout>
    <Padding>
      <slot />
    </Padding>
  </DefaultLayout>
</template>
