import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { getLanguageBySlug, availableLanguages } from '@config/language'
import Footer from '@components/Footer.vue'
import { i18n, loadLanguagePair, setActiveLanguage } from '@/i18n'

const english = getLanguageBySlug('en-us')!

afterEach(() => {
  setActiveLanguage(english)
})

describe('footer', () => {
  it('renders translated sections, internal routes, and safe external links', async () => {
    for (const language of availableLanguages) {
      await loadLanguagePair(language)
      setActiveLanguage(language)

      const wrapper = mount(Footer, {
        global: {
          plugins: [i18n],
          stubs: {
            RouterLink: {
              props: ['to'],
              template: '<a class="router-link-stub"><slot /></a>',
            },
          },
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
      expect(wrapper.findAll('.router-link-stub')).toHaveLength(4)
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
    }
  })
})
