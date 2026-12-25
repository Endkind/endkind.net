<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ text: string; query: string; active?: boolean }>()

const segments = computed(() => {
  if (!props.active || !props.query.trim()) {
    return [{ text: props.text, matched: false }]
  }

  const terms = [...new Set(props.query.trim().split(/\s+/u))]
  const expression = new RegExp(
    `(${terms.map((term) => term.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&')).join('|')})`,
    'giu',
  )
  return props.text
    .split(expression)
    .filter(Boolean)
    .map((text) => ({
      text,
      matched: terms.some((term) => text.toLocaleLowerCase().includes(term.toLocaleLowerCase())),
    }))
})
</script>

<template>
  <span>
    <span
      v-for="(segment, index) in segments"
      :key="index"
      :class="segment.matched ? 'underline decoration-2 underline-offset-2' : undefined"
      >{{ segment.text }}</span
    >
  </span>
</template>
