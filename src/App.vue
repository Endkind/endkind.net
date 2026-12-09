<script setup lang="ts">
  import { onMounted, ref } from 'vue'

  const isDev = import.meta.env.DEV
  const currentDomain = ref<string>('')

  onMounted(() => {
    currentDomain.value = window.location.hostname
  })
</script>

<template>
  <RouterView v-if="isDev" />
  <div v-else class="flex flex-col items-center justify-center h-screen">
    <div class="card card-border w-fit">
      <div class="card-body">
        <h2 class="card-title flex-col items-start gap-0 tracking-tight sm:flex-row sm:items-center sm:gap-2">
          <span>Welcome to the Website from</span>
          <span class="text-primary">Endkind Ender</span>
        </h2>
        <p>
          {{ currentDomain }} is being rebuilt for a better experience.
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped></style>
