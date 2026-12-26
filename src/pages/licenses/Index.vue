<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import LicenseIcon from '@components/LicenseIcon.vue'
import Navbar from '@components/Navbar.vue'
import { fallbackLanguage, getLanguageBySlug } from '@config/language'
import { loadLicenses } from '@/services/licenses'
import { getLanguageFromPath, localizedRouteTarget } from '@/router/language'
import type { License } from '@/types/license'

defineOptions({ name: 'LicenseIndexPage' })

const route = useRoute()
const router = useRouter()
const { t } = useI18n()
const currentLanguage = computed(
  () => getLanguageFromPath(route.path) ?? getLanguageBySlug(fallbackLanguage)!,
)
const licenses = ref<License[]>([])
const isLoading = ref(true)
const hasLoadError = ref(false)

function licenseTarget(slug: string) {
  return localizedRouteTarget(
    router,
    { name: 'License details', params: { slug } },
    currentLanguage.value,
  )
}

onMounted(async () => {
  try {
    licenses.value = await loadLicenses()
  } catch {
    hasLoadError.value = true
  } finally {
    isLoading.value = false
  }
})
</script>

<template>
  <Navbar />
  <main class="mx-auto w-full max-w-6xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
    <header class="space-y-3">
      <h1 class="text-3xl font-bold tracking-tight sm:text-4xl">
        {{ t('licenses.title') }}
      </h1>
      <p class="max-w-3xl text-base-content/70">{{ t('licenses.description') }}</p>
    </header>

    <p v-if="isLoading" role="status" class="text-base-content/70">
      {{ t('licenses.loading') }}
    </p>
    <p v-else-if="hasLoadError" role="alert" class="alert alert-error">
      {{ t('licenses.loadError') }}
    </p>
    <template v-else>
      <p class="text-sm text-base-content/70" aria-live="polite">
        {{ t('licenses.resultsCount', { count: licenses.length }) }}
      </p>
      <ul class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <li v-for="license in licenses" :key="license.slug" class="min-w-0">
          <RouterLink
            :to="licenseTarget(license.slug)"
            class="card h-full border border-base-300 bg-base-100 transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <div class="card-body gap-4">
              <div class="flex items-center gap-3">
                <LicenseIcon :icon="license.icon" :size="36" />
                <h2 class="card-title min-w-0 break-words text-lg">{{ license.name }}</h2>
              </div>
              <p class="grow text-sm text-base-content/70">{{ license.description }}</p>
              <span
                class="badge badge-outline h-auto min-h-6 w-fit max-w-full whitespace-normal break-words px-2 py-1 text-left leading-snug font-mono"
              >
                {{ license.license }}
              </span>
            </div>
          </RouterLink>
        </li>
      </ul>
    </template>
  </main>
</template>
