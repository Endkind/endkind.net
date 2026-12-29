import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { RouterView } from 'vue-router'
import { getLanguageBySlug, availableLanguages } from '@config/language'
import { imprintConfig } from '@config/imprint'
import { siteOperator } from '@config/site'
import { i18n, loadLanguagePair, setActiveLanguage } from '@/i18n'
import router from '../router'

const english = getLanguageBySlug('en-us')!
const initialDomains = imprintConfig.domains.map((domain) => ({ ...domain }))

afterEach(() => {
  imprintConfig.domains.splice(0, imprintConfig.domains.length, ...initialDomains)
  imprintConfig.permittedUsesRoute = undefined
  setActiveLanguage(english)
})

describe('imprint page', () => {
  it('registers the localized route and exposes translated search sections', async () => {
    for (const language of availableLanguages) {
      await loadLanguagePair(language)
      setActiveLanguage(language)

      const resolved = router.resolve(`/${language.slug}/imprint`)
      const route = resolved.matched[resolved.matched.length - 1]
      expect(resolved.name).toBe('Imprint')
      expect(route?.components?.default).toBeDefined()
      expect(route?.meta.sections?.map((section) => section.id)).toEqual([
        'provider',
        'scope',
        'content-liability',
        'external-links',
        'copyright',
      ])
    }
  })

  it('renders translated legal content, independent contact details, and localized links', async () => {
    for (const language of availableLanguages) {
      await loadLanguagePair(language)
      setActiveLanguage(language)
      await router.push(`/${language.slug}/imprint`)
      await router.isReady()

      const wrapper = mount(RouterView, {
        global: {
          plugins: [createPinia(), i18n, router],
        },
        attachTo: document.body,
      })

      expect(wrapper.get('h1').text()).toBe(language.slug === 'de-de' ? 'Impressum' : 'Imprint')
      expect(wrapper.findAll('article section').map((section) => section.attributes('id'))).toEqual(
        ['provider', 'scope', 'content-liability', 'external-links', 'copyright'],
      )
      expect(
        wrapper.findAll('article section h2').map((heading) => heading.text().match(/^\d+/)?.[0]),
      ).toEqual(['1', '2', '3', '4', '5'])
      expect(imprintConfig.operator).toEqual(siteOperator)
      expect(imprintConfig.operator).not.toBe(siteOperator)
      expect(wrapper.get('#provider address').text()).toContain('Alexander Vetugov')
      expect(wrapper.get('#provider address').text()).toContain('Schwalbenstr. 19')
      expect(wrapper.get('#provider address').text()).toContain('74613 Öhringen')
      expect(wrapper.get('#provider address').text()).toContain(
        language.slug === 'de-de' ? 'Deutschland' : 'Germany',
      )
      expect(wrapper.get('#provider address').text()).toContain('support@endkind.net')
      expect(wrapper.get('#provider').text()).not.toContain('Google Workspace')
      expect(wrapper.get('#provider a[href$="/privacy#contact"]').attributes('href')).toBe(
        `/${language.slug}/privacy#contact`,
      )

      const scope = wrapper.get('#scope')
      expect(scope.text()).toContain(window.location.hostname)
      expect(scope.get(`a[href="${window.location.origin}"]`).attributes('target')).toBeUndefined()
      expect(scope.get(`a[href="${window.location.origin}"]`).text()).toBe(window.location.hostname)
      expect(scope.get('a[href="https://endkind.github.io"]').attributes()).toMatchObject({
        target: '_blank',
        rel: 'noopener noreferrer',
      })
      expect(scope.get('a[href="https://endkind.github.io"]').text()).toBe('endkind.github.io')
      expect(scope.get('li').text()).not.toContain('einschließlich aller Subdomains')

      const german = language.slug === 'de-de'
      const contentLiability = wrapper.get('#content-liability')
      const contentLiabilityTitle = german
        ? 'Haftung für Inhalte und Funktionen'
        : 'Liability for content and functions'
      expect(contentLiability.get('h2').text()).toContain(contentLiabilityTitle)
      expect(wrapper.get('.table-of-contents a[href="#content-liability"]').text()).toContain(
        contentLiabilityTitle,
      )
      expect(contentLiability.findAll('p').map((paragraph) => paragraph.text())).toEqual(
        german
          ? [
              'Die Nutzung der bereitgestellten Inhalte, Informationen, Funktionen und Werkzeuge erfolgt auf eigene Verantwortung. Für deren Richtigkeit, Vollständigkeit, Aktualität, Verfügbarkeit und Fehlerfreiheit wird keine Gewähr übernommen.',
              'Eine Haftung für Schäden, die aus der Nutzung oder Nichtnutzung der bereitgestellten Angebote entstehen, ist ausgeschlossen, soweit dies gesetzlich zulässig ist. Zwingende gesetzliche Haftungsbestimmungen bleiben unberührt.',
            ]
          : [
              'Use of the provided content, information, functions, and tools is at your own responsibility. No warranty is given as to their accuracy, completeness, timeliness, availability, or freedom from errors.',
              'Liability for damages arising from the use or non-use of the services provided is excluded to the extent permitted by law. Mandatory statutory liability provisions remain unaffected.',
            ],
      )
      expect(wrapper.get('#external-links p').text()).toBe(
        german
          ? 'Die Inhalte verlinkter externer Webseiten werden nicht fortlaufend überprüft. Bei Hinweisen auf rechtswidrige, fehlerhafte oder anderweitig problematische Inhalte werden die betreffenden Links geprüft und erforderlichenfalls entfernt. Entsprechende Hinweise können über die angegebenen Kontaktmöglichkeiten gemeldet werden.'
          : 'The content of linked external websites is not reviewed on an ongoing basis. If there are indications of unlawful, erroneous, or otherwise problematic content, the relevant links will be reviewed and removed if necessary. Such indications can be reported using the contact details provided.',
      )
      expect(
        wrapper
          .get('#copyright')
          .findAll('p')
          .map((paragraph) => paragraph.text()),
      ).toEqual(
        german
          ? [
              'Alle Rechte an den eigenen urheberrechtlich geschützten Inhalten bleiben vorbehalten.',
              'Die Vervielfältigung, Bearbeitung, Verbreitung, öffentliche Wiedergabe sowie jede sonstige urheberrechtlich relevante Nutzung dieser Inhalte sind ohne vorherige schriftliche Genehmigung untersagt, sofern keine ausdrückliche Nutzungserlaubnis vorliegt oder die Nutzung gesetzlich gestattet ist.',
              'Darüber hinaus werden auf diesen Webseiten Inhalte und Komponenten Dritter verwendet. Für diese gelten die jeweiligen Urheber- und Lizenzbestimmungen. Informationen zu den verwendeten Drittanbieterkomponenten und den zugehörigen Lizenzen finden sich in der Lizenzübersicht.',
            ]
          : [
              'All rights to our own copyright-protected content are reserved.',
              'Reproduction, adaptation, distribution, public communication, and any other use relevant under copyright law of this content are prohibited without prior written permission, unless explicit permission to use has been granted or the use is permitted by law.',
              'Furthermore, these websites use content and components provided by third parties. Their respective copyright and licence terms apply. Information about the third-party components used and the associated licences can be found in the licence overview.',
            ],
      )
      expect(wrapper.get('#copyright').get(`a[href="/${language.slug}/licenses"]`).text()).toBe(
        language.slug === 'de-de' ? 'Lizenzübersicht' : 'licence overview',
      )
      expect(wrapper.get('#copyright').text()).not.toContain('Nutzungserlaubnissen')
      expect(wrapper.text()).not.toContain('imprint.sections.')

      const sectionIds = new Set(
        wrapper.findAll('article section').map((section) => section.attributes('id')),
      )
      for (const link of wrapper.findAll('.table-of-contents a')) {
        expect(sectionIds.has(link.attributes('href')?.slice(1) ?? '')).toBe(true)
      }

      wrapper.unmount()
    }
  })

  it('displays the translated subdomain note when configured', async () => {
    imprintConfig.domains[0]!.includeSubdomains = true

    for (const language of availableLanguages) {
      await loadLanguagePair(language)
      setActiveLanguage(language)
      await router.push(`/${language.slug}/imprint`)
      await router.isReady()

      const wrapper = mount(RouterView, {
        global: {
          plugins: [createPinia(), i18n, router],
        },
        attachTo: document.body,
      })

      expect(wrapper.get('#scope').text()).toContain(
        language.slug === 'de-de' ? 'einschließlich aller Subdomains' : 'including all subdomains',
      )
      expect(wrapper.get('#scope li').text().replace(/\s+/g, ' ')).toBe(
        language.slug === 'de-de'
          ? 'endkind.github.io einschließlich aller Subdomains'
          : 'endkind.github.io including all subdomains',
      )
      wrapper.unmount()
    }
  })

  it('renumbers sections when hiding the empty scope and localizes the permitted-uses link', async () => {
    imprintConfig.domains.splice(0)
    imprintConfig.permittedUsesRoute = { name: 'Licenses' }
    await loadLanguagePair(english)
    setActiveLanguage(english)
    await router.push('/en-us/imprint')
    await router.isReady()

    const wrapper = mount(RouterView, {
      global: {
        plugins: [createPinia(), i18n, router],
      },
      attachTo: document.body,
    })

    expect(wrapper.find('#scope').exists()).toBe(false)
    expect(wrapper.find('.table-of-contents a[href="#scope"]').exists()).toBe(false)
    expect(
      wrapper.findAll('article section h2').map((heading) => heading.text().match(/^\d+/)?.[0]),
    ).toEqual(['1', '2', '3', '4'])
    expect(wrapper.findAll('#copyright a[href="/en-us/licenses"]')[1]?.text()).toBe(
      'permitted uses',
    )
    expect(wrapper.get('#copyright').text()).toContain('expressly permitted uses')
    wrapper.unmount()
  })
})
