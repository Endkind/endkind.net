<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import SocialIcon from '@components/Footer/SocialIcon.vue'
import { footerSections, footerSocialLinks } from '@config/footer'
import { fallbackLanguage, getLanguageBySlug } from '@config/language'
import { defaultSiteName } from '@config/site'
import { getLanguageFromPath, localizedRouteTarget } from '@/router/language'

defineOptions({ name: 'SiteFooter' })

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const currentLanguage = computed(
  () => getLanguageFromPath(route.path) ?? getLanguageBySlug(fallbackLanguage)!,
)
const currentYear = new Date().getFullYear()
const copyrightStartYear = 2022
const copyrightYears =
  currentYear > copyrightStartYear ? `${copyrightStartYear}–${currentYear}` : `${currentYear}`
</script>

<template>
  <footer class="mt-auto w-full bg-base-200 text-base-content">
    <div class="footer sm:footer-horizontal mx-auto max-w-7xl px-6 py-10 lg:px-10">
      <nav
        v-for="section in footerSections"
        :key="section.titleKey"
        :aria-label="t(section.titleKey)"
        class="w-full justify-items-center text-center sm:justify-items-start sm:text-left"
      >
        <h2 class="footer-title">{{ t(section.titleKey) }}</h2>
        <template v-for="link in section.links" :key="link.labelKey">
          <RouterLink
            v-if="'to' in link"
            :to="localizedRouteTarget(router, link.to, currentLanguage)"
            class="link link-hover"
          >
            {{ t(link.labelKey) }}
          </RouterLink>
          <a
            v-else
            :href="link.href"
            :target="link.target"
            :rel="link.target === '_blank' ? 'noopener noreferrer' : undefined"
            class="link link-hover"
          >
            {{ t(link.labelKey) }}
          </a>
        </template>
      </nav>
    </div>
    <div class="border-t border-base-300 px-6 py-4 lg:px-10">
      <div
        class="footer-bottom mx-auto flex max-w-7xl flex-col items-center gap-2 text-center sm:flex-row sm:justify-between sm:text-left"
      >
        <p class="text-sm text-base-content/70">© {{ copyrightYears }} {{ defaultSiteName }}</p>
        <nav class="footer-socials flex items-center gap-4" :aria-label="t('footer.links.github')">
          <a
            v-for="link in footerSocialLinks"
            :key="link.labelKey"
            :href="link.href"
            :target="link.target"
            :rel="link.target === '_blank' ? 'noopener noreferrer' : undefined"
            :aria-label="t(link.labelKey)"
            class="footer-social-link link link-hover inline-flex items-center"
          >
            <SocialIcon :icon="link.icon" :size="24" />
          </a>
        </nav>
      </div>
    </div>
  </footer>
</template>
