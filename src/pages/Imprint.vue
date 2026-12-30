<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  EnvelopeIcon,
  GlobeAltIcon,
  LinkIcon,
  MapPinIcon,
  ShieldCheckIcon,
  UserIcon,
} from '@heroicons/vue/24/outline'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import Layout from '@components/Layout/TableOfContents/Centered.vue'
import SectionHeading from '@components/SectionHeading.vue'
import type { SectionNavigationGroup } from '@components/SectionNavigation/types'
import { fallbackLanguage, getLanguageBySlug } from '@config/language'
import { imprintConfig } from '@config/imprint'
import { getLanguageFromPath, localizedRouteTarget } from '@/router/language'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const currentLanguage = computed(
  () => getLanguageFromPath(route.path) ?? getLanguageBySlug(fallbackLanguage)!,
)
const currentHostname = window.location.hostname
const currentOrigin = window.location.origin

const sectionNavigationGroups = computed<readonly SectionNavigationGroup[]>(() => [
  {
    titleKey: 'imprint.navigation.sections',
    entries: [
      {
        id: 'provider',
        titleKey: 'imprint.sections.provider.title',
        icon: { heroicon: UserIcon },
      },
      ...(imprintConfig.domains.length > 0
        ? [
            {
              id: 'scope',
              titleKey: 'imprint.sections.scope.title',
              icon: { heroicon: GlobeAltIcon },
            },
          ]
        : []),
      {
        id: 'content-liability',
        titleKey: 'imprint.sections.contentLiability.title',
        icon: { heroicon: ShieldCheckIcon },
      },
      {
        id: 'external-links',
        titleKey: 'imprint.sections.externalLinks.title',
        icon: { heroicon: LinkIcon },
      },
      {
        id: 'copyright',
        titleKey: 'imprint.sections.copyright.title',
        icon: { heroicon: ShieldCheckIcon },
      },
    ],
  },
])

function getSectionNumber(sectionId: string) {
  return (
    sectionNavigationGroups.value
      .flatMap((group) => group.entries)
      .findIndex((entry) => entry.id === sectionId) + 1
  )
}

const privacyContactTarget = computed(() =>
  localizedRouteTarget(router, { name: 'Privacy', hash: '#contact' }, currentLanguage.value),
)
const licensesTarget = computed(() =>
  localizedRouteTarget(router, { name: 'Licenses' }, currentLanguage.value),
)
const permittedUsesTarget = computed(() =>
  imprintConfig.permittedUsesRoute
    ? localizedRouteTarget(router, imprintConfig.permittedUsesRoute, currentLanguage.value)
    : undefined,
)
</script>

<template>
  <Layout class="imprint-page" :groups="sectionNavigationGroups">
    <div class="imprint-page-content space-y-10">
      <header class="w-full space-y-4">
        <h1 class="text-3xl font-bold tracking-tight sm:text-4xl">{{ t('imprint.title') }}</h1>
      </header>

      <article class="imprint-content w-full space-y-10 leading-relaxed">
        <section id="provider" class="scroll-mt-24 space-y-4">
          <SectionHeading id="provider" :title="t('imprint.sections.provider.title')">
            {{ getSectionNumber('provider') }}. {{ t('imprint.sections.provider.title') }}
          </SectionHeading>
          <address class="space-y-2 not-italic">
            <div class="flex items-start gap-3">
              <UserIcon class="mt-1 size-5 shrink-0 text-base-content/70" aria-hidden="true" />
              <span>{{ imprintConfig.operator.name }}</span>
            </div>
            <div class="flex items-start gap-3">
              <MapPinIcon class="mt-1 size-5 shrink-0 text-base-content/70" aria-hidden="true" />
              <span>
                {{ imprintConfig.operator.street }}<br />
                {{ imprintConfig.operator.postalCode }} {{ imprintConfig.operator.city }}<br />
                {{ t(`imprint.values.countries.${imprintConfig.operator.countryCode}`) }}
              </span>
            </div>
            <div class="flex items-start gap-3">
              <EnvelopeIcon class="mt-1 size-5 shrink-0 text-base-content/70" aria-hidden="true" />
              <a class="link link-primary" :href="`mailto:${imprintConfig.operator.email}`">
                {{ imprintConfig.operator.email }}
              </a>
            </div>
          </address>
          <i18n-t keypath="imprint.sections.provider.contactNote" tag="p">
            <template #privacyPolicy>
              <RouterLink class="link link-primary" :to="privacyContactTarget">
                {{ t('imprint.links.privacyPolicy') }}
              </RouterLink>
            </template>
          </i18n-t>
        </section>

        <section v-if="imprintConfig.domains.length > 0" id="scope" class="scroll-mt-24 space-y-4">
          <SectionHeading id="scope" :title="t('imprint.sections.scope.title')">
            {{ getSectionNumber('scope') }}. {{ t('imprint.sections.scope.title') }}
          </SectionHeading>
          <i18n-t keypath="imprint.sections.scope.intro" tag="p">
            <template #domain>
              <a class="link link-primary" :href="currentOrigin">{{ currentHostname }}</a>
            </template>
          </i18n-t>
          <ul class="list-disc space-y-1 pl-6">
            <li v-for="domain in imprintConfig.domains" :key="domain.url">
              <a
                class="link link-primary"
                :href="domain.url"
                target="_blank"
                rel="noopener noreferrer"
                >{{ domain.displayName }}</a
              >
              <span v-if="domain.includeSubdomains">
                &nbsp;{{ t('imprint.sections.scope.includesSubdomains') }}
              </span>
            </li>
          </ul>
        </section>

        <section id="content-liability" class="scroll-mt-24 space-y-4">
          <SectionHeading
            id="content-liability"
            :title="t('imprint.sections.contentLiability.title')"
          >
            {{ getSectionNumber('content-liability') }}.
            {{ t('imprint.sections.contentLiability.title') }}
          </SectionHeading>
          <p>{{ t('imprint.sections.contentLiability.firstParagraph') }}</p>
          <p>{{ t('imprint.sections.contentLiability.secondParagraph') }}</p>
        </section>

        <section id="external-links" class="scroll-mt-24 space-y-4">
          <SectionHeading id="external-links" :title="t('imprint.sections.externalLinks.title')">
            {{ getSectionNumber('external-links') }}.
            {{ t('imprint.sections.externalLinks.title') }}
          </SectionHeading>
          <p>{{ t('imprint.sections.externalLinks.body') }}</p>
        </section>

        <section id="copyright" class="scroll-mt-24 space-y-4">
          <SectionHeading id="copyright" :title="t('imprint.sections.copyright.title')">
            {{ getSectionNumber('copyright') }}. {{ t('imprint.sections.copyright.title') }}
          </SectionHeading>
          <p>{{ t('imprint.sections.copyright.firstParagraph') }}</p>
          <p>{{ t('imprint.sections.copyright.secondParagraph') }}</p>
          <i18n-t keypath="imprint.sections.copyright.thirdParagraph" tag="p">
            <template #licensesOverview>
              <RouterLink class="link link-primary" :to="licensesTarget">
                {{ t('imprint.links.licensesOverview') }}
              </RouterLink>
            </template>
          </i18n-t>
          <i18n-t
            v-if="permittedUsesTarget"
            keypath="imprint.sections.copyright.permittedUsesNote"
            tag="p"
          >
            <template #permittedUses>
              <RouterLink class="link link-primary" :to="permittedUsesTarget">
                {{ t('imprint.links.permittedUses') }}
              </RouterLink>
            </template>
          </i18n-t>
        </section>
      </article>
    </div>
  </Layout>
</template>
