<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'

const props = withDefaults(
  defineProps<{
    id: string
    title: string
    level?: 2 | 3 | 4 | 5 | 6
  }>(),
  { level: 2 },
)

const { t } = useI18n()
const router = useRouter()
const copyStatus = ref<'copied' | 'failed'>()

async function copySectionLink() {
  const url = new URL(window.location.href)
  url.hash = props.id
  await router.replace({ hash: url.hash })
  const section = document.getElementById(props.id)
  section?.scrollIntoView?.({
    behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    block: 'start',
  })

  try {
    await navigator.clipboard.writeText(url.toString())
    copyStatus.value = 'copied'
  } catch {
    copyStatus.value = 'failed'
  }
}
</script>

<template>
  <div class="flex items-center gap-2">
    <button
      type="button"
      class="btn btn-outline btn-xs btn-square shrink-0"
      :aria-label="t('common.copySectionLink', { title })"
      :title="t('common.copySectionLink', { title })"
      @click="copySectionLink"
    >
      #
    </button>
    <component
      :is="`h${level}`"
      class="min-w-0"
      :class="level === 2 ? 'text-xl font-bold' : 'text-lg font-semibold'"
    >
      <slot />
    </component>
  </div>
  <span v-if="copyStatus" class="sr-only" role="status">
    {{ t(copyStatus === 'copied' ? 'common.sectionLinkCopied' : 'common.sectionLinkCopyFailed') }}
  </span>
</template>
