<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { siDocker } from 'simple-icons'
import type { SimpleIcon as SimpleIconData } from 'simple-icons'
import { searchConfig } from '@config/search'
import SimpleIcon from '@components/SimpleIcon.vue'
import type { RouteSearchIcon } from '@/types/search'

const props = defineProps<{ icon?: RouteSearchIcon; favicon?: string }>()
type SimpleIconShape = Pick<SimpleIconData, 'title' | 'path' | 'slug' | 'hex'>

const brokenImage = ref(false)
const brokenFavicon = ref(false)
const simpleIconData = ref<SimpleIconShape | null>(null)
let allSimpleIcons: Promise<Map<string, SimpleIconShape>> | undefined
let iconRequest = 0

watch(
  () => [props.icon, props.favicon],
  () => {
    brokenImage.value = false
    brokenFavicon.value = false
  },
)

watch(
  () => props.icon,
  async (icon) => {
    const request = ++iconRequest
    simpleIconData.value = null
    if (!icon || !('simpleIcon' in icon) || !icon.simpleIcon) {
      return
    }
    if (icon.simpleIcon === 'docker') {
      simpleIconData.value = siDocker
      return
    }

    allSimpleIcons ??= import('simple-icons').then((module) => {
      const icons = new Map<string, SimpleIconShape>()
      for (const value of Object.values(module)) {
        if (typeof value === 'object' && value !== null && 'slug' in value) {
          const item = value as SimpleIconShape
          icons.set(item.slug, item)
        }
      }
      return icons
    })
    try {
      const resolved = (await allSimpleIcons).get(icon.simpleIcon)
      if (request === iconRequest) {
        simpleIconData.value = resolved ?? null
      }
    } catch {
      if (request === iconRequest) {
        simpleIconData.value = null
      }
    }
  },
  { immediate: true },
)

const source = computed(() => {
  if (props.icon && 'image' in props.icon && !brokenImage.value) {
    return 'image'
  }
  if (props.icon && 'heroicon' in props.icon && props.icon.heroicon) {
    return 'heroicon'
  }
  if (props.icon && 'simpleIcon' in props.icon && props.icon.simpleIcon) {
    return simpleIconData.value?.slug === props.icon.simpleIcon ? 'simpleIcon' : getFallbackSource()
  }
  return getFallbackSource()
})

function getFallbackSource() {
  if (
    props.icon &&
    'image' in props.icon &&
    brokenImage.value &&
    props.favicon &&
    !brokenFavicon.value
  ) {
    return 'favicon'
  }
  if (props.favicon && !brokenFavicon.value) {
    return 'favicon'
  }
  return 'fallback'
}

const simpleIcon = computed(() => {
  return simpleIconData.value
})

const simpleIconColor = computed(() => {
  if (!props.icon || !('simpleIcon' in props.icon) || !props.icon.simpleIcon) {
    return 'currentColor'
  }
  if (props.icon.color === 'brand') {
    return `#${simpleIconData.value?.hex ?? '000000'}`
  }
  return props.icon.color ?? 'currentColor'
})
</script>

<template>
  <img
    v-if="source === 'image' && icon && 'image' in icon"
    :src="icon.image"
    alt=""
    class="size-6 shrink-0 object-contain"
    aria-hidden="true"
    @error="brokenImage = true"
  />
  <img
    v-else-if="source === 'favicon' && favicon"
    :src="favicon"
    alt=""
    class="size-6 shrink-0 object-contain"
    aria-hidden="true"
    @error="brokenFavicon = true"
  />
  <SimpleIcon
    v-else-if="source === 'simpleIcon' && simpleIcon"
    :icon="simpleIcon"
    :size="24"
    :color="simpleIconColor"
    aria-hidden="true"
  />
  <component
    v-else-if="source === 'heroicon' && icon && 'heroicon' in icon"
    :is="icon.heroicon"
    class="size-6 shrink-0"
    :style="{ color: icon.color ?? 'currentColor' }"
    aria-hidden="true"
  />
  <component v-else :is="searchConfig.fallbackIcon" class="size-6 shrink-0" aria-hidden="true" />
</template>
