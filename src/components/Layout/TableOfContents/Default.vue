<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import DefaultLayout from '@components/Layout/Default.vue'
import SectionNavigation from '@components/SectionNavigation.vue'
import type { SectionNavigationGroup } from '@components/SectionNavigation/types'

defineOptions({ name: 'TableOfContentsDefaultLayout' })

defineProps<{
  groups: readonly SectionNavigationGroup[]
  label: string
}>()

const tocOffset = ref(0)
let navbarElement: HTMLElement | null = null

function updateTocOffset() {
  const navbarBottom = navbarElement?.getBoundingClientRect().bottom ?? 0
  tocOffset.value = Math.max(0, Math.min(navbarBottom, window.innerHeight))
}

onMounted(() => {
  navbarElement = document.querySelector<HTMLElement>('.layout-default .navbar')
  updateTocOffset()
  window.addEventListener('scroll', updateTocOffset, { passive: true })
  window.addEventListener('resize', updateTocOffset)
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', updateTocOffset)
  window.removeEventListener('resize', updateTocOffset)
})
</script>

<template>
  <DefaultLayout>
    <div
      class="grid w-full gap-y-10 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-x-4 lg:gap-y-10 print:block"
      data-toc-layout
    >
      <aside
        class="table-of-contents card rounded-box mx-4 mt-4 h-fit border border-base-300 bg-base-100 print:hidden sm:mx-6 lg:sticky lg:top-0 lg:mx-0 lg:mt-0 lg:h-[calc(100dvh-var(--table-of-contents-offset))] lg:overflow-y-auto lg:rounded-none"
        :style="{ '--table-of-contents-offset': `${tocOffset}px` }"
      >
        <div class="card-body gap-3 p-4">
          <SectionNavigation :groups="groups" :label="label" />
        </div>
      </aside>
      <div class="min-w-0" data-toc-content>
        <slot />
      </div>
    </div>
  </DefaultLayout>
</template>
