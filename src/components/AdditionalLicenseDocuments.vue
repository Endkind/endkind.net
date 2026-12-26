<script setup lang="ts">
import MarkdownIt from 'markdown-it'
import type { AdditionalLicenseDocument } from '@/types/license'

defineOptions({ name: 'AdditionalLicenseDocuments' })

defineProps<{ documents: readonly AdditionalLicenseDocument[] }>()

const markdown = new MarkdownIt({ html: false })
markdown.renderer.rules.link_open = (tokens, index, options, env, self) => {
  const token = tokens[index]
  const href = token?.attrGet('href')

  if (token && typeof href === 'string' && /^(?:https?:)?\/\//iu.test(href)) {
    token.attrSet('target', '_blank')
    token.attrSet('rel', 'noopener noreferrer')
  }

  return self.renderToken(tokens, index, options)
}
</script>

<template>
  <section v-if="documents.length" class="space-y-4">
    <h2 class="text-xl font-semibold">{{ $t('licenses.additionalDocuments') }}</h2>
    <details
      v-for="document in documents"
      :key="document.filename"
      class="collapse collapse-arrow border border-base-300 bg-base-200"
    >
      <summary class="collapse-title font-semibold">{{ document.filename }}</summary>
      <div
        class="collapse-content markdown-content space-y-4 text-base-content"
        v-html="markdown.render(document.content)"
      ></div>
    </details>
  </section>
</template>
