<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import DefaultLayout from '@components/Layout/Default.vue'
import SectionNavigation from '@components/SectionNavigation.vue'
import type { SectionNavigationGroup } from '@components/SectionNavigation/types'

defineOptions({ name: 'TableOfContentsDefaultLayout' })

defineProps<{
  groups: readonly SectionNavigationGroup[]
}>()

const tableOfContentsElement = ref<HTMLElement | null>(null)
let navbarElement: HTMLElement | null = null
let footerElement: HTMLElement | null = null
let layoutObserver: ResizeObserver | null = null

function updateTocOffset() {
  const navbarBottom = navbarElement?.getBoundingClientRect().bottom ?? 0
  const tocOffset = Math.max(0, Math.min(navbarBottom, window.innerHeight))
  const footerTop = footerElement?.getBoundingClientRect().top ?? Number.POSITIVE_INFINITY
  const availableHeight = Math.min(window.innerHeight - tocOffset, footerTop - tocOffset)
  tableOfContentsElement.value?.style.setProperty(
    '--table-of-contents-height',
    `${Math.max(0, availableHeight)}px`,
  )
}

onMounted(() => {
  navbarElement = document.querySelector<HTMLElement>('.layout-default .navbar')
  const contentElement = document.querySelector<HTMLElement>('[data-toc-content]')
  footerElement = document.querySelector<HTMLElement>('.layout-default footer')
  updateTocOffset()
  window.addEventListener('scroll', updateTocOffset, { passive: true })
  window.addEventListener('resize', updateTocOffset)

  if (typeof ResizeObserver !== 'undefined') {
    layoutObserver = new ResizeObserver(updateTocOffset)
    for (const element of [navbarElement, contentElement, footerElement]) {
      if (element) {
        layoutObserver.observe(element)
      }
    }
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', updateTocOffset)
  window.removeEventListener('resize', updateTocOffset)
  layoutObserver?.disconnect()
})
</script>

<template>
  <DefaultLayout>
    <div
      class="grid w-full gap-y-10 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-x-4 lg:gap-y-10 print:block"
      data-toc-layout
    >
      <aside
        ref="tableOfContentsElement"
        class="table-of-contents card rounded-box mx-4 mt-4 h-fit border border-base-300 bg-base-100 print:hidden sm:mx-6 lg:sticky lg:top-0 lg:mx-0 lg:mt-0 lg:h-[var(--table-of-contents-height)] lg:overflow-y-auto lg:rounded-none"
      >
        <div class="card-body gap-3 p-4">
          <SectionNavigation :groups="groups" />
        </div>
      </aside>
      <div class="min-w-0" data-toc-content>
        <slot />
      </div>
    </div>
  </DefaultLayout>
</template>
