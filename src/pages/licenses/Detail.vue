<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { ArrowLeftIcon, ClipboardDocumentIcon, GlobeAltIcon } from '@heroicons/vue/24/outline'
import { useI18n } from 'vue-i18n'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import AdditionalLicenseDocuments from '@components/AdditionalLicenseDocuments.vue'
import LicenseIcon from '@components/LicenseIcon.vue'
import Navbar from '@components/Navbar.vue'
import RepositoryIcon from '@components/RepositoryIcon.vue'
import { fallbackLanguage, getLanguageBySlug } from '@config/language'
import { loadLicenseDetails } from '@/services/licenses'
import { getLanguageFromPath, localizedRouteTarget } from '@/router/language'
import type { LicenseDetails } from '@/types/license'

defineOptions({ name: 'LicenseDetailPage' })

const route = useRoute()
const router = useRouter()
const { t } = useI18n()
const currentLanguage = computed(
  () => getLanguageFromPath(route.path) ?? getLanguageBySlug(fallbackLanguage)!,
)
const overviewTarget = computed(() =>
  localizedRouteTarget(router, { name: 'Licenses' }, currentLanguage.value),
)
const license = ref<LicenseDetails>()
const isLoading = ref(true)
const hasLoadError = ref(false)
const copyStatus = ref<'copied' | 'error'>()
let activeRequest = 0

watch(
  () => route.params.slug,
  async (slug) => {
    const requestId = ++activeRequest
    license.value = undefined
    isLoading.value = true
    hasLoadError.value = false
    copyStatus.value = undefined

    try {
      const requestedLicense = typeof slug === 'string' ? await loadLicenseDetails(slug) : undefined
      if (requestId === activeRequest) {
        license.value = requestedLicense
        hasLoadError.value = requestedLicense === undefined
      }
    } catch {
      if (requestId === activeRequest) {
        hasLoadError.value = true
      }
    } finally {
      if (requestId === activeRequest) {
        isLoading.value = false
      }
    }
  },
  { immediate: true },
)

onBeforeUnmount(() => {
  activeRequest += 1
})

async function copyLicenseText() {
  if (!license.value) {
    return
  }

  try {
    await navigator.clipboard.writeText(license.value.licenseText)
    copyStatus.value = 'copied'
  } catch {
    copyStatus.value = 'error'
  }
}
</script>

<template>
  <Navbar />
  <main class="mx-auto w-full max-w-6xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
    <RouterLink :to="overviewTarget" class="btn btn-ghost w-fit">
      <ArrowLeftIcon class="size-5" aria-hidden="true" />
      {{ t('licenses.backToOverview') }}
    </RouterLink>

    <p v-if="isLoading" role="status" class="text-base-content/70">
      {{ t('licenses.loading') }}
    </p>
    <p v-else-if="hasLoadError || !license" role="alert" class="alert alert-error">
      {{ t('licenses.loadError') }}
    </p>
    <template v-else>
      <header class="space-y-4">
        <div class="flex items-start gap-4">
          <LicenseIcon :icon="license.icon" :size="48" />
          <div class="min-w-0 space-y-2">
            <h1 class="break-words text-3xl font-bold tracking-tight sm:text-4xl">
              {{ license.name }}
            </h1>
            <p class="text-base-content/70">{{ license.description }}</p>
          </div>
        </div>
        <span class="badge badge-outline">{{ license.license }}</span>
        <div class="flex flex-wrap gap-3">
          <a
            v-if="license.website"
            :href="license.website"
            target="_blank"
            rel="noopener noreferrer"
            class="btn btn-outline"
          >
            <GlobeAltIcon class="size-5" aria-hidden="true" />
            {{ t('licenses.website') }}
          </a>
          <a
            v-if="license.repository"
            :href="license.repository"
            target="_blank"
            rel="noopener noreferrer"
            class="btn btn-outline"
          >
            <RepositoryIcon :href="license.repository" class="size-5" aria-hidden="true" />
            {{ t('licenses.repository') }}
          </a>
        </div>
      </header>

      <section class="space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <h2 class="text-xl font-semibold">{{ t('licenses.licenseText') }}</h2>
          <button type="button" class="btn btn-sm btn-outline" @click="copyLicenseText">
            <ClipboardDocumentIcon class="size-4" aria-hidden="true" />
            {{ t('licenses.copyLicenseText') }}
          </button>
        </div>
        <p v-if="copyStatus" role="status" class="text-sm text-base-content/70">
          {{ t(copyStatus === 'copied' ? 'licenses.copied' : 'licenses.copyFailed') }}
        </p>
        <pre
          tabindex="0"
          class="max-h-[70vh] overflow-auto rounded-box border border-base-300 bg-base-200 p-4 text-sm leading-relaxed"
          :aria-label="t('licenses.licenseText')"
        ><code>{{ license.licenseText }}</code></pre>
      </section>

      <AdditionalLicenseDocuments :documents="license.additionalDocuments" />
    </template>
  </main>
</template>
