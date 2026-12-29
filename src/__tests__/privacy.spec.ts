import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { nextTick } from 'vue'
import { RouterView } from 'vue-router'
import { getLanguageBySlug, availableLanguages } from '@config/language'
import { privacyConfig } from '@config/privacy'
import { siteOperator } from '@config/site'
import { i18n, loadLanguagePair, setActiveLanguage } from '@/i18n'
import { getSearchablePages, findSearchResults } from '@/search'
import { searchConfig } from '@config/search'
import router from '../router'

const english = getLanguageBySlug('en-us')!
const documentOffsetClass = 'lg:ml-[max(0px,calc((100%_-_66rem)/3))]'

afterEach(() => {
  setActiveLanguage(english)
})

describe('privacy page', () => {
  it('registers the localized privacy route and includes it in automatic page search', async () => {
    for (const language of availableLanguages) {
      await loadLanguagePair(language)
      setActiveLanguage(language)

      const resolved = router.resolve(`/${language.slug}/privacy`)
      const route = resolved.matched[resolved.matched.length - 1]
      expect(resolved.name).toBe('Privacy')
      expect(route?.components?.default).toBeDefined()

      const pages = getSearchablePages(router, (key) => i18n.global.t(key))
      const privacyPage = pages.find(({ name }) => name === 'Privacy')
      expect(privacyPage).toMatchObject({
        path: '/privacy',
        title: i18n.global.t('privacy.title'),
        trackVisits: true,
      })
      expect(privacyPage?.sections.map(({ id }) => id)).toEqual([
        'responsible',
        'hosting',
        'local-storage',
        'contact',
        'rights',
      ])

      const settings = {
        display: { ...searchConfig.defaults.display },
        searchIn: { ...searchConfig.defaults.searchIn },
      }
      const results = findSearchResults(
        pages,
        language.slug === 'de-de' ? 'Datenschutz' : 'Privacy',
        settings,
        i18n.global.locale.value,
        (key) => i18n.global.t(key),
      )
      expect(results.some(({ page }) => page.name === 'Privacy')).toBe(true)
    }
  })

  it('renders the complete translated document and matching contents links in both languages', async () => {
    for (const language of availableLanguages) {
      await loadLanguagePair(language)
      setActiveLanguage(language)
      await router.push(`/${language.slug}/privacy`)
      await router.isReady()

      const wrapper = mount(RouterView, {
        global: {
          plugins: [createPinia(), i18n, router],
        },
        attachTo: document.body,
      })

      expect(wrapper.get('h1').text()).toBe(i18n.global.t('privacy.title'))
      expect(wrapper.findAll('article section').map((section) => section.attributes('id'))).toEqual(
        ['responsible', 'hosting', 'local-storage', 'contact', 'rights'],
      )
      expect(wrapper.get('[role="note"]').text()).toBe(i18n.global.t('privacy.publicationNotice'))
      expect(wrapper.text()).toContain(privacyConfig.contact.email)
      expect(wrapper.text()).toContain(siteOperator.name)
      expect(wrapper.text()).toContain(siteOperator.street)
      expect(wrapper.text()).toContain(siteOperator.postalCode)
      expect(wrapper.text()).toContain(siteOperator.city)
      expect(wrapper.text()).toContain(language.slug === 'de-de' ? 'Deutschland' : 'Germany')
      expect(wrapper.get('#hosting').text()).toContain(
        language.slug === 'de-de'
          ? 'Die Website wird bei einem externen Hostinganbieter in Deutschland betrieben.'
          : 'The website is operated by an external hosting provider in Germany.',
      )
      expect(wrapper.get('#responsible address').findAll('[aria-hidden="true"]')).toHaveLength(3)
      expect(wrapper.text()).not.toContain('Cloudflare')
      expect(wrapper.findAll('article section button')).toHaveLength(5)
      expect(wrapper.find('#open-items').exists()).toBe(false)
      expect(wrapper.get('#hosting').text()).toContain(
        language.slug === 'de-de' ? 'Quellport' : 'source port',
      )
      expect(wrapper.get('#hosting').text()).toContain('00:00')
      expect(wrapper.get('#hosting').text()).not.toMatch(
        /Auftragsverarbeitung|data processing agreement/i,
      )
      expect(wrapper.get('#local-storage').text()).toContain(
        language.slug === 'de-de'
          ? 'keine automatische Ablaufzeit'
          : 'does not expire automatically',
      )
      expect(wrapper.get('#local-storage').text()).toContain(
        language.slug === 'de-de' ? 'gemäß § 25 Abs. 2 Nr. 2 TDDDG' : 'Section 25(2), No. 2 TDDDG',
      )
      expect(wrapper.get('#contact').text()).not.toMatch(/CDPA|support@endkind\.net/i)
      expect(wrapper.get('#contact').text()).toContain('180')
      expect(wrapper.get('#contact').text()).toContain(
        language.slug === 'de-de'
          ? 'Bei einer Kontaktaufnahme per E-Mail werden Ihre Absenderadresse, der Nachrichteninhalt und gegebenenfalls Anlagen verarbeitet.'
          : 'When you contact us by email, your sender address, message, and any attachments are processed.',
      )
      expect(wrapper.get('#rights').text()).toContain(
        language.slug === 'de-de' ? 'Art. 21 DSGVO' : 'Article 21 GDPR',
      )
      expect(wrapper.get('#rights strong').text()).toBe(
        language.slug === 'de-de' ? 'Widerspruchsrecht' : 'Right to object',
      )
      expect(
        wrapper
          .get('#contact')
          .find('a[href="https://cloud.google.com/privacy/common-privacy-principles"]')
          .exists(),
      ).toBe(true)
      expect(
        wrapper
          .get('#contact')
          .find('a[href="https://cloud.google.com/terms/alternative-transfer-solution"]')
          .exists(),
      ).toBe(true)
      expect(wrapper.get('#responsible h2').text()).toBe(
        `1. ${i18n.global.t('privacy.sections.responsible.title')}`,
      )
      expect(wrapper.text()).not.toContain('privacy.sections.')
      expect(wrapper.text()).not.toMatch(
        /ACME|Dokploy|Traefik|Nginx|json-file|\/api\/search\/popular/u,
      )
      expect(wrapper.find('details').exists()).toBe(false)
      expect(wrapper.find('[role="tab"]').exists()).toBe(false)

      const sectionIds = new Set([
        ...wrapper.findAll('article section').map((section) => section.attributes('id')),
        ...wrapper.findAll('article h3').map((heading) => heading.attributes('id')),
      ])
      expect(
        wrapper
          .get('[data-toc-layout] aside')
          .element.compareDocumentPosition(wrapper.get('.privacy-content').element) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy()
      expect(wrapper.get('[data-toc-layout]').classes()).toContain(
        'lg:grid-cols-[16rem_minmax(0,1fr)]',
      )
      expect(wrapper.get('[data-toc-layout]').classes()).toContain('lg:gap-x-4')
      expect(wrapper.get('[data-toc-document]').classes()).toContain('max-w-5xl')
      expect(wrapper.get('[data-toc-document]').classes()).toContain(documentOffsetClass)
      expect(wrapper.get('[data-toc-document]').classes()).toContain('pt-8')
      expect(wrapper.get('[data-toc-document]').classes()).toContain('lg:pt-12')
      expect(wrapper.get('[data-toc-document]').classes()).toContain('pb-4')
      expect(wrapper.get('[data-toc-document]').classes()).toContain('sm:pb-6')
      expect(wrapper.get('[data-toc-document]').classes()).toContain('lg:pb-8')
      expect(wrapper.get('.table-of-contents').classes()).toContain(
        'lg:h-[var(--table-of-contents-height)]',
      )
      expect(wrapper.get('.table-of-contents').classes()).toContain('lg:sticky')
      expect(wrapper.get('.table-of-contents').classes()).toContain('rounded-box')
      expect(wrapper.get('.table-of-contents').classes()).toContain('lg:rounded-none')
      expect(wrapper.get('.table-of-contents').classes()).toContain('mt-4')
      expect(wrapper.get('.table-of-contents').classes()).toContain('lg:mt-0')
      const toc = wrapper.get('.table-of-contents').element
      const navbar = wrapper.get('.privacy-page .navbar').element
      const footer = wrapper.get('.privacy-page footer').element
      let navbarBottom = 64
      const footerTop = Number.POSITIVE_INFINITY
      Object.defineProperty(navbar, 'getBoundingClientRect', {
        configurable: true,
        value: () => ({ bottom: navbarBottom }) as DOMRect,
      })
      Object.defineProperty(footer, 'getBoundingClientRect', {
        configurable: true,
        value: () => ({ top: footerTop }) as DOMRect,
      })
      window.dispatchEvent(new Event('scroll'))
      await nextTick()
      expect(toc.getAttribute('style')).toContain(
        `--table-of-contents-height: ${window.innerHeight - 64}px`,
      )
      navbarBottom = 0
      window.dispatchEvent(new Event('scroll'))
      await nextTick()
      expect(toc.getAttribute('style')).toContain(
        `--table-of-contents-height: ${window.innerHeight}px`,
      )
      expect(wrapper.find('.table-of-contents h2').exists()).toBe(false)
      expect(wrapper.get('.table-of-contents nav').attributes('aria-label')).toBe(
        i18n.global.t('common.tableOfContents'),
      )
      for (const heading of wrapper.findAll(
        '.table-of-contents [data-section-navigation-group] h3',
      )) {
        expect(heading.classes()).toContain('card-title')
        expect(heading.classes()).toContain('text-base')
      }
      expect(wrapper.get('header').classes()).toContain('w-full')
      expect(wrapper.get('header').classes()).not.toContain('py-8')
      expect(wrapper.get('header').classes()).not.toContain('lg:py-12')
      expect(wrapper.get('.privacy-page-content').classes()).toContain('space-y-10')
      expect(wrapper.get('.privacy-content').classes()).toContain('w-full')
      expect(wrapper.get('.privacy-content').classes()).not.toContain('max-w-prose')
      expect(wrapper.findAll('.table-of-contents [data-section-icon]')).toHaveLength(8)
      for (const link of wrapper.findAll('.table-of-contents > .card-body > nav a')) {
        expect(sectionIds.has(link.attributes('href')?.slice(1) ?? '')).toBe(true)
      }

      await wrapper
        .get('[data-section-navigation-entry="local-storage"] [data-section-navigation-toggle]')
        .trigger('click')
      for (const link of wrapper.findAll('.table-of-contents a')) {
        expect(sectionIds.has(link.attributes('href')?.slice(1) ?? '')).toBe(true)
      }
      wrapper.unmount()
    }
  })

  it('uses the shared operator and contact details', () => {
    expect(siteOperator).toEqual({
      name: 'Alexander Vetugov',
      street: 'Schwalbenstr. 19',
      postalCode: '74613',
      city: 'Öhringen',
      countryCode: 'DE',
      email: 'support@endkind.net',
    })
    expect(privacyConfig.responsibleParty).toBe(siteOperator)
    expect(privacyConfig.contact.email).toBe(siteOperator.email)
    expect(privacyConfig.contact.emailProvider).toBe('Google Workspace')
  })
})
