<script setup lang="ts">
import Padding from '@components/Layout/Shared/Padding.vue'
import DefaultLayout from '@components/Layout/TableOfContents/Default.vue'
import type { SectionNavigationGroup } from '@components/SectionNavigation/types'

defineOptions({ name: 'PaddedTableOfContentsLayout' })

defineProps<{
  groups: readonly SectionNavigationGroup[]
  label: string
}>()
</script>

<template>
  <DefaultLayout :groups="groups" :label="label">
    <Padding class="pt-8 lg:pt-12">
      <slot />
    </Padding>
  </DefaultLayout>
</template>
