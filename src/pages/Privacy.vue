<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  AdjustmentsHorizontalIcon,
  ChartBarIcon,
  ComputerDesktopIcon,
  EnvelopeIcon,
  MapPinIcon,
  ServerIcon,
  ShieldCheckIcon,
  SparklesIcon,
  UserIcon,
} from '@heroicons/vue/24/outline'
import Navbar from '@components/Navbar.vue'
import SectionNavigation from '@components/SectionNavigation.vue'
import SectionHeading from '@components/SectionHeading.vue'
import type { SectionNavigationGroup } from '@components/SectionNavigation/types'
import { privacyConfig } from '@config/privacy'

const { t, locale } = useI18n()

const sectionNavigationGroups = computed<readonly SectionNavigationGroup[]>(() => [
  {
    titleKey: 'privacy.navigation.overview',
    entries: [
      {
        id: 'responsible',
        titleKey: 'privacy.sections.responsible.title',
        icon: { heroicon: UserIcon },
      },
      {
        id: 'hosting',
        titleKey: 'privacy.sections.hosting.title',
        icon: { heroicon: ServerIcon },
      },
    ],
  },
  {
    titleKey: 'privacy.navigation.dataProcessing',
    entries: [
      {
        id: 'local-storage',
        titleKey: 'privacy.sections.localStorage.title',
        icon: { heroicon: ComputerDesktopIcon },
        children: [
          {
            id: 'local-storage-appearance',
            titleKey: 'privacy.sections.localStorage.appearance.title',
            icon: { heroicon: SparklesIcon },
          },
          {
            id: 'local-storage-search-settings',
            titleKey: 'privacy.sections.localStorage.searchSettings.title',
            icon: { heroicon: AdjustmentsHorizontalIcon },
          },
          {
            id: 'local-storage-personalization',
            titleKey: 'privacy.sections.localStorage.personalization.title',
            icon: { heroicon: ChartBarIcon },
          },
        ],
      },
      {
        id: 'contact',
        titleKey: 'privacy.sections.contact.title',
        icon: { heroicon: EnvelopeIcon },
      },
    ],
  },
  {
    titleKey: 'privacy.navigation.additional',
    entries: [
      {
        id: 'rights',
        titleKey: 'privacy.sections.rights.title',
        icon: { heroicon: ShieldCheckIcon },
      },
    ],
  },
])

const formattedDate = computed(() =>
  new Intl.DateTimeFormat(locale.value, { dateStyle: 'long', timeZone: 'UTC' }).format(
    new Date(`${privacyConfig.lastUpdated}T00:00:00Z`),
  ),
)

const tocOffset = ref(0)
let navbarElement: HTMLElement | null = null

function updateTocOffset() {
  const navbarBottom = navbarElement?.getBoundingClientRect().bottom ?? 0
  tocOffset.value = Math.max(0, Math.min(navbarBottom, window.innerHeight))
}

onMounted(() => {
  navbarElement = document.querySelector<HTMLElement>('.privacy-page .navbar')
  updateTocOffset()
  window.addEventListener('scroll', updateTocOffset, { passive: true })
  window.addEventListener('resize', updateTocOffset)
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', updateTocOffset)
  window.removeEventListener('resize', updateTocOffset)
})
</script>

<template>
  <div class="privacy-page flex min-h-dvh flex-col bg-base-100 text-base-content">
    <Navbar class="print:hidden" />
    <main class="w-full flex-1 print:block">
      <div
        class="grid w-full gap-y-10 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-x-4 lg:gap-y-10 print:block"
        data-privacy-layout
      >
        <aside
          class="privacy-toc card rounded-box mx-4 mt-4 h-fit border border-base-300 bg-base-100 print:hidden sm:mx-6 lg:sticky lg:top-0 lg:mx-0 lg:mt-0 lg:rounded-l-none lg:h-[calc(100dvh-var(--privacy-toc-offset))] lg:overflow-y-auto"
          :style="{ '--privacy-toc-offset': `${tocOffset}px` }"
        >
          <div class="card-body gap-3 p-4">
            <SectionNavigation
              :groups="sectionNavigationGroups"
              :label="t('privacy.tableOfContents')"
            />
          </div>
        </aside>

        <div
          class="privacy-document mx-auto w-full max-w-5xl space-y-10 px-4 sm:px-6 lg:ml-[max(0px,calc((100%_-_66rem)/3))] lg:mr-0 lg:px-0"
          data-privacy-document
        >
          <header class="w-full space-y-4 py-8 lg:py-12">
            <h1 class="text-3xl font-bold tracking-tight sm:text-4xl">{{ t('privacy.title') }}</h1>
            <p class="text-base-content/75">{{ t('privacy.intro') }}</p>
            <p class="text-sm text-base-content/70">
              {{ t('privacy.lastUpdated', { date: formattedDate }) }}
            </p>
            <div class="alert alert-warning" role="note">
              <p>{{ t('privacy.publicationNotice') }}</p>
            </div>
          </header>

          <article class="privacy-content w-full space-y-10 leading-relaxed">
            <section id="responsible" class="scroll-mt-24 space-y-4">
              <SectionHeading id="responsible" :title="t('privacy.sections.responsible.title')">
                1. {{ t('privacy.sections.responsible.title') }}
              </SectionHeading>
              <p>{{ t('privacy.sections.responsible.body') }}</p>
              <address class="space-y-2 not-italic">
                <div class="flex items-start gap-3">
                  <UserIcon class="mt-1 size-5 shrink-0 text-base-content/70" aria-hidden="true" />
                  <span>{{ privacyConfig.responsibleParty.name }}</span>
                </div>
                <div class="flex items-start gap-3">
                  <MapPinIcon
                    class="mt-1 size-5 shrink-0 text-base-content/70"
                    aria-hidden="true"
                  />
                  <span>
                    {{ privacyConfig.responsibleParty.street }}<br />
                    {{ privacyConfig.responsibleParty.postalCode }}
                    {{ privacyConfig.responsibleParty.city }}<br />
                    {{
                      t(`privacy.values.countries.${privacyConfig.responsibleParty.countryCode}`)
                    }}
                  </span>
                </div>
                <div class="flex items-start gap-3">
                  <EnvelopeIcon
                    class="mt-1 size-5 shrink-0 text-base-content/70"
                    aria-hidden="true"
                  />
                  <a
                    class="link link-primary"
                    :href="`mailto:${privacyConfig.responsibleParty.email}`"
                  >
                    {{ privacyConfig.responsibleParty.email }}
                  </a>
                </div>
              </address>
            </section>

            <section id="hosting" class="scroll-mt-24 space-y-4">
              <SectionHeading id="hosting" :title="t('privacy.sections.hosting.title')">
                2. {{ t('privacy.sections.hosting.title') }}
              </SectionHeading>
              <p>{{ t('privacy.sections.hosting.description') }}</p>
              <p>{{ t('privacy.sections.hosting.accessDataIntro') }}</p>
              <ul class="list-disc space-y-1 pl-6">
                <li>{{ t('privacy.sections.hosting.accessData.ipAndPort') }}</li>
                <li>{{ t('privacy.sections.hosting.accessData.dateAndTime') }}</li>
                <li>{{ t('privacy.sections.hosting.accessData.resources') }}</li>
                <li>{{ t('privacy.sections.hosting.accessData.browser') }}</li>
                <li>{{ t('privacy.sections.hosting.accessData.referrer') }}</li>
                <li>{{ t('privacy.sections.hosting.accessData.requestDetails') }}</li>
              </ul>
              <p>{{ t('privacy.sections.hosting.legalBasis') }}</p>
              <p>
                {{ t('privacy.sections.hosting.retention') }}
              </p>
            </section>

            <section id="local-storage" class="scroll-mt-24 space-y-6">
              <SectionHeading id="local-storage" :title="t('privacy.sections.localStorage.title')">
                3. {{ t('privacy.sections.localStorage.title') }}
              </SectionHeading>
              <p>{{ t('privacy.sections.localStorage.intro') }}</p>
              <p>{{ t('privacy.sections.localStorage.legalBasis') }}</p>
              <div class="space-y-3">
                <h3 id="local-storage-appearance" class="scroll-mt-24 text-lg font-semibold">
                  3.1 {{ t('privacy.sections.localStorage.appearance.title') }}
                </h3>
                <p>{{ t('privacy.sections.localStorage.appearance.body') }}</p>
              </div>
              <div class="space-y-3">
                <h3 id="local-storage-search-settings" class="scroll-mt-24 text-lg font-semibold">
                  3.2 {{ t('privacy.sections.localStorage.searchSettings.title') }}
                </h3>
                <p>{{ t('privacy.sections.localStorage.searchSettings.body') }}</p>
              </div>
              <div class="space-y-3">
                <h3 id="local-storage-personalization" class="scroll-mt-24 text-lg font-semibold">
                  3.3 {{ t('privacy.sections.localStorage.personalization.title') }}
                </h3>
                <p>{{ t('privacy.sections.localStorage.personalization.body') }}</p>
                <p>{{ t('privacy.sections.localStorage.personalization.consent') }}</p>
              </div>
            </section>

            <section id="contact" class="scroll-mt-24 space-y-4">
              <SectionHeading id="contact" :title="t('privacy.sections.contact.title')">
                4. {{ t('privacy.sections.contact.title') }}
              </SectionHeading>
              <p>{{ t('privacy.sections.contact.dataAndPurpose') }}</p>
              <p>{{ t('privacy.sections.contact.legalBasis') }}</p>
              <p>
                {{
                  t('privacy.sections.contact.emailProvider', {
                    provider: privacyConfig.contact.emailProvider,
                  })
                }}
              </p>
              <p>{{ t('privacy.sections.contact.internationalTransfers') }}</p>
              <p>
                <a
                  class="link link-primary"
                  href="https://cloud.google.com/privacy/common-privacy-principles"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {{ t('privacy.sections.contact.privacyInformation') }}
                </a>
              </p>
              <p>
                <a
                  class="link link-primary"
                  href="https://cloud.google.com/terms/alternative-transfer-solution"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {{ t('privacy.sections.contact.transferInformation') }}
                </a>
              </p>
              <p>{{ t('privacy.sections.contact.deletion') }}</p>
            </section>

            <section id="rights" class="scroll-mt-24 space-y-4">
              <SectionHeading id="rights" :title="t('privacy.sections.rights.title')">
                5. {{ t('privacy.sections.rights.title') }}
              </SectionHeading>
              <p>{{ t('privacy.sections.rights.summary') }}</p>
              <p>
                <strong>{{ t('privacy.sections.rights.objectionTitle') }}</strong>
              </p>
              <p>{{ t('privacy.sections.rights.objection') }}</p>
              <p>{{ t('privacy.sections.rights.withdrawal') }}</p>
              <p>{{ t('privacy.sections.rights.contact') }}</p>
            </section>
          </article>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
@media print {
  .privacy-page {
    color: #000 !important;
    background: #fff !important;
  }

  .privacy-content,
  .privacy-content * {
    color: #000 !important;
  }

  .privacy-content section {
    break-inside: avoid-page;
  }
}
</style>
