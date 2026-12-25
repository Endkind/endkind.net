<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

const props = defineProps<{ text: string; query: string; active?: boolean }>()
const { locale } = useI18n()

function normalize(value: string) {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLocaleLowerCase(locale.value)
}

const segments = computed(() => {
  if (!props.active || !props.query.trim()) {
    return [{ text: props.text, matched: false }]
  }

  const originalIndexes: { start: number; end: number }[] = []
  let normalizedText = ''
  let originalIndex = 0

  for (const character of props.text) {
    const start = originalIndex
    const end = start + character.length
    originalIndex = end
    const normalizedCharacter = normalize(character)

    if (!normalizedCharacter) {
      const previousIndex = originalIndexes[originalIndexes.length - 1]
      if (previousIndex) {
        previousIndex.end = end
      }
      continue
    }

    normalizedText += normalizedCharacter
    for (let index = 0; index < normalizedCharacter.length; index += 1) {
      originalIndexes.push({ start, end })
    }
  }

  const matchedCharacters = Array.from({ length: props.text.length }, () => false)
  const terms = [...new Set(props.query.trim().split(/\s+/u).map(normalize).filter(Boolean))]
  for (const term of terms) {
    let matchIndex = normalizedText.indexOf(term)
    while (matchIndex !== -1) {
      const start = originalIndexes[matchIndex]?.start
      const end = originalIndexes[matchIndex + term.length - 1]?.end
      if (start !== undefined && end !== undefined) {
        for (let index = start; index < end; index += 1) {
          matchedCharacters[index] = true
        }
      }
      matchIndex = normalizedText.indexOf(term, matchIndex + 1)
    }
  }

  const result: { text: string; matched: boolean }[] = []
  let segmentStart = 0
  for (let index = 1; index <= props.text.length; index += 1) {
    if (matchedCharacters[index] === matchedCharacters[segmentStart]) {
      continue
    }
    result.push({
      text: props.text.slice(segmentStart, index),
      matched: matchedCharacters[segmentStart] ?? false,
    })
    segmentStart = index
  }
  return result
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
