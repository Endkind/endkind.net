<script setup lang="ts">
import { computed } from 'vue'
import SimpleIcon from '@components/SimpleIcon.vue'
import { getRepositoryIcon } from '@ts/repositoryIcon'

defineOptions({ name: 'RepositoryIcon' })

const props = withDefaults(defineProps<{ href: string; size?: number | string }>(), { size: 24 })
const icon = computed(() => getRepositoryIcon(props.href))
</script>

<template>
  <SimpleIcon :icon="icon" :size="size" aria-hidden="true" class="shrink-0" />
</template>
