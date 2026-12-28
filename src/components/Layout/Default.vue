<script setup lang="ts">
import Footer from '@components/Footer.vue'
import Navbar from '@components/Navbar.vue'

defineOptions({ name: 'DefaultLayout' })
</script>

<template>
  <div class="layout-default flex min-h-dvh flex-col bg-base-100 text-base-content">
    <Navbar class="print:hidden" />
    <main class="w-full flex-1 print:block">
      <slot />
    </main>
    <Footer />
  </div>
</template>
