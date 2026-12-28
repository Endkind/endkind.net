<script setup lang="ts">
import Default from '@components/Layout/Default.vue'
import Padding from '@components/Layout/Shared/Padding.vue'

defineOptions({ name: 'PaddedLayout' })
</script>

<template>
  <Default>
    <Padding>
      <slot />
    </Padding>
  </Default>
</template>
