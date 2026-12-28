<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import Layout from '@components/Layout/Padded.vue'

const { t } = useI18n()
</script>

<template>
  <Layout>
    <div class="mx-auto max-w-4xl space-y-8">
      <h1 class="text-3xl font-bold">{{ t('example.foo.title') }}</h1>

      <section id="overview" class="scroll-mt-24 space-y-3">
        <h2 class="text-2xl font-semibold">{{ t('example.foo.overview') }}</h2>
        <p>{{ t('example.foo.overviewText') }}</p>
      </section>

      <section id="configuration" class="scroll-mt-24 space-y-3">
        <h2 class="text-2xl font-semibold">{{ t('example.foo.configuration') }}</h2>
        <p>{{ t('example.foo.configurationText') }}</p>
      </section>

      <section id="usage" class="scroll-mt-24 space-y-3">
        <h2 class="text-2xl font-semibold">{{ t('example.foo.usage') }}</h2>
        <p>{{ t('example.foo.usageText') }}</p>
      </section>
    </div>
  </Layout>
</template>
