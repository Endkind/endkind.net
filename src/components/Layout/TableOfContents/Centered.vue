<script setup lang="ts">
import TableOfContentsDefault from '@components/Layout/TableOfContents/Default.vue'
import type { SectionNavigationGroup } from '@components/SectionNavigation/types'

defineOptions({ name: 'CenteredTableOfContentsLayout' })

defineProps<{
  groups: readonly SectionNavigationGroup[]
  label: string
}>()
</script>

<template>
  <TableOfContentsDefault :groups="groups" :label="label">
    <div
      class="mx-auto w-full max-w-5xl px-4 pt-8 pb-4 sm:px-6 sm:pb-6 lg:ml-[max(0px,calc((100%_-_66rem)/3))] lg:mr-0 lg:px-0 lg:pt-12 lg:pb-8"
      data-toc-document
    >
      <slot />
    </div>
  </TableOfContentsDefault>
</template>
