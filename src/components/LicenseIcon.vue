<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import SimpleIcon from '@components/SimpleIcon.vue'
import { licenseConfig } from '@config/licenses'
import type { LicenseIcon as LicenseIconData } from '@/types/license'

defineOptions({ name: 'LicenseIcon' })

const props = withDefaults(
  defineProps<{
    icon?: LicenseIconData
    size?: number | string
  }>(),
  { size: 40 },
)

const imageFailed = ref(false)
const cssSize = computed(() => (typeof props.size === 'number' ? `${props.size}px` : props.size))
const displayedIcon = computed(() =>
  imageFailed.value ? licenseConfig.fallbackIcon : (props.icon ?? licenseConfig.fallbackIcon),
)
const imageSource = computed(() => {
  if ('localImage' in displayedIcon.value) {
    return displayedIcon.value.localImage
  }
  if ('externalImage' in displayedIcon.value) {
    return displayedIcon.value.externalImage
  }
  return undefined
})
const simpleIconData = computed(() =>
  'simpleIcon' in displayedIcon.value ? displayedIcon.value.simpleIcon : undefined,
)
const simpleIconColor = computed(() =>
  simpleIconData.value?.hex ? `#${simpleIconData.value.hex}` : 'currentColor',
)

watch(
  () => props.icon,
  () => {
    imageFailed.value = false
  },
)
</script>

<template>
  <component
    :is="displayedIcon.heroicon"
    v-if="'heroicon' in displayedIcon"
    class="shrink-0 text-primary"
    :style="{ width: cssSize, height: cssSize }"
    aria-hidden="true"
  />
  <SimpleIcon
    v-else-if="simpleIconData"
    :icon="simpleIconData"
    :size="size"
    :color="simpleIconColor"
    aria-hidden="true"
    class="shrink-0"
  />
  <img
    v-else-if="imageSource"
    :src="imageSource.src"
    :alt="imageSource.alt ?? ''"
    :style="{ width: cssSize, height: cssSize }"
    class="shrink-0 object-contain"
    aria-hidden="true"
    @error="imageFailed = true"
  />
</template>
