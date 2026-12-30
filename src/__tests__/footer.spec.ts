import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import { getLanguageBySlug, availableLanguages } from '@config/language'
import Footer from '@components/Footer.vue'
import { i18n, loadLanguagePair, setActiveLanguage } from '@/i18n'

const english = getLanguageBySlug('en-us')!
const Page = { template: '<div />' }

function createFooterRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', name: 'index', component: Page, alias: ['/de-de/', '/en-us/'] },
      {
        path: '/docker',
        name: 'Docker',
        component: Page,
        alias: ['/de-de/docker', '/en-us/docker'],
      },
      {
        path: '/licenses',
        name: 'Licenses',
        component: Page,
        alias: ['/de-de/licenses', '/en-us/licenses'],
      },
      {
        path: '/privacy',
        name: 'Privacy',
        component: Page,
        alias: ['/de-de/privacy', '/en-us/privacy'],
      },
      {
        path: '/imprint',
        name: 'Imprint',
        component: Page,
        alias: ['/de-de/imprint', '/en-us/imprint'],
      },
    ],
  })
}

afterEach(() => {
  setActiveLanguage(english)
})

describe('footer', () => {
  it('renders translated sections, internal routes, and safe external links', async () => {
    for (const language of availableLanguages) {
      await loadLanguagePair(language)
      setActiveLanguage(language)
      const router = createFooterRouter()
      await router.push(`/${language.slug}/`)

      const wrapper = mount(Footer, {
        global: {
          plugins: [i18n, router],
        },
      })

      wrapper.findAll('.footer nav').forEach((section) => {
        expect(section.classes()).toEqual(
          expect.arrayContaining([
            'w-full',
            'justify-items-center',
            'text-center',
            'sm:justify-items-start',
            'sm:text-left',
          ]),
        )
      })
      expect(wrapper.get('.footer-bottom').classes()).toEqual(
        expect.arrayContaining(['items-center', 'text-center', 'sm:text-left']),
      )
      expect(wrapper.findAll('.footer-title').map((title) => title.text())).toEqual(
        language.slug === 'de-de' ? ['Entdecken', 'Rechtliches'] : ['Explore', 'Legal'],
      )
      const internalLinks = wrapper.findAll('.footer nav a')
      expect(internalLinks).toHaveLength(5)
      expect(internalLinks.map((link) => link.attributes('href'))).toEqual([
        `/${language.slug}/`,
        `/${language.slug}/docker`,
        `/${language.slug}/licenses`,
        `/${language.slug}/imprint`,
        `/${language.slug}/privacy`,
      ])
      const legalSectionLabel = language.slug === 'de-de' ? 'Rechtliches' : 'Legal'
      const exploreSectionLabel = language.slug === 'de-de' ? 'Entdecken' : 'Explore'
      expect(wrapper.get(`nav[aria-label="${legalSectionLabel}"]`).text()).toContain(
        language.slug === 'de-de' ? 'Lizenzen' : 'Licenses',
      )
      expect(wrapper.get(`nav[aria-label="${exploreSectionLabel}"]`).text()).not.toContain(
        language.slug === 'de-de' ? 'Lizenzen' : 'Licenses',
      )
      expect(wrapper.get('.footer-social-link').attributes()).toMatchObject({
        href: 'https://github.com/Endkind',
        'aria-label': 'GitHub',
        target: '_blank',
        rel: 'noopener noreferrer',
      })
      expect(wrapper.get('.footer-social-link svg').attributes('aria-hidden')).toBe('true')
      expect(wrapper.findAll('.footer-social-link')).toHaveLength(1)
      expect(wrapper.get('.footer-bottom p').text()).toBe(
        `© 2022–${new Date().getFullYear()} Endkind Ender`,
      )
      expect(wrapper.get('.footer-bottom').html().indexOf('©')).toBeLessThan(
        wrapper.get('.footer-bottom').html().indexOf('footer-social-link'),
      )
      expect(wrapper.text()).toContain(language.slug === 'de-de' ? 'Startseite' : 'Home')

      wrapper.unmount()
      router.removeRoute('index')
      router.removeRoute('Docker')
      router.removeRoute('Licenses')
      router.removeRoute('Privacy')
      router.removeRoute('Imprint')
    }
  })
})
