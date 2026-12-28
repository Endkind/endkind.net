import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createI18n } from 'vue-i18n'
import { createMemoryHistory, createRouter } from 'vue-router'
import { siVuedotjs } from 'simple-icons'
import AdditionalLicenseDocuments from '@components/AdditionalLicenseDocuments.vue'
import LicenseIcon from '@components/LicenseIcon.vue'
import RepositoryIcon from '@components/RepositoryIcon.vue'
import LicenseDetailPage from '@/pages/licenses/Detail.vue'
import LicenseIndexPage from '@/pages/licenses/Index.vue'
import * as licenseService from '@/services/licenses'

afterEach(() => vi.restoreAllMocks())

describe('license components', () => {
  it('renders documents in the supplied order, closed by default, without executing embedded HTML', () => {
    const wrapper = mount(AdditionalLicenseDocuments, {
      props: {
        documents: [
          {
            filename: 'alpha',
            content:
              '# Alpha\n\n## Details\n\n- first\n- second\n\n<script>alert(1)</script>\n\n[External](https://example.com)\n\n[Internal](/licenses)',
          },
          { filename: 'beta', content: 'Beta content' },
        ],
      },
      global: { mocks: { $t: (key: string) => key } },
    })

    expect(wrapper.findAll('summary').map((summary) => summary.text())).toEqual(['alpha', 'beta'])
    expect(wrapper.findAll('details').every((details) => !details.attributes('open'))).toBe(true)
    expect(wrapper.find('.markdown-content h1').text()).toBe('Alpha')
    expect(wrapper.find('.markdown-content h2').text()).toBe('Details')
    expect(wrapper.findAll('.markdown-content ul li')).toHaveLength(2)
    expect(wrapper.find('script').exists()).toBe(false)
    expect(wrapper.text()).toContain('<script>alert(1)</script>')
    expect(wrapper.get('a[href="https://example.com"]').attributes()).toMatchObject({
      target: '_blank',
      rel: 'noopener noreferrer',
    })
    expect(wrapper.get('a[href="/licenses"]').attributes('target')).toBeUndefined()
  })

  it('hides the additional documents section when no documents are available', () => {
    const wrapper = mount(AdditionalLicenseDocuments, {
      props: { documents: [] },
      global: { mocks: { $t: (key: string) => key } },
    })

    expect(wrapper.find('section').exists()).toBe(false)
  })

  it('uses the configured fallback icon when an image fails to load', async () => {
    const wrapper = mount(LicenseIcon, {
      props: { icon: { localImage: { src: '/missing.png' } } },
    })

    await wrapper.find('img').trigger('error')

    expect(wrapper.find('img').exists()).toBe(false)
    expect(wrapper.find('svg').exists()).toBe(true)
  })

  it('preserves string CSS sizes for image icons', () => {
    const wrapper = mount(LicenseIcon, {
      props: { icon: { localImage: { src: '/icon.svg' } }, size: '2rem' },
    })

    expect(wrapper.find('img').element.getAttribute('style')).toContain('width: 2rem;')
  })

  it('renders Simple Icons in their brand color', () => {
    const wrapper = mount(LicenseIcon, {
      props: { icon: { simpleIcon: siVuedotjs } },
    })

    expect(wrapper.find('svg').attributes('fill')).toBe(`#${siVuedotjs.hex}`)
  })

  it('renders repository provider icons in the inherited monochrome color', () => {
    const wrapper = mount(RepositoryIcon, {
      props: { href: 'https://github.com/vuejs/core' },
    })

    expect(wrapper.find('svg').attributes('fill')).toBe('currentColor')
  })

  it('wraps long license labels within overview cards', async () => {
    const longLicenseLabel = 'MIT (website repository; see additional asset-specific terms)'
    vi.spyOn(licenseService, 'loadLicenses').mockResolvedValue([
      {
        slug: 'papermc',
        name: 'PaperMC',
        description: 'PaperMC project assets.',
        license: longLicenseLabel,
      },
    ])
    const i18n = createI18n({
      legacy: false,
      locale: 'en-US',
      messages: {
        'en-US': {
          licenses: {
            title: 'Licenses',
            description: 'Project licenses',
            loading: 'Loading',
            loadError: 'Could not load licenses',
            resultsCount: '{count} licenses',
          },
        },
      },
    })
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        {
          path: '/:language(de-de|en-us)?/licenses',
          name: 'Licenses',
          component: { template: '' },
        },
        {
          path: '/:language(de-de|en-us)?/licenses/:slug',
          name: 'License details',
          component: { template: '' },
        },
      ],
    })
    await router.push('/licenses')
    await router.isReady()
    const wrapper = mount(LicenseIndexPage, {
      global: {
        plugins: [router, i18n],
        stubs: { Navbar: true, Footer: true },
      },
    })
    await flushPromises()

    await vi.waitFor(() => expect(wrapper.text()).toContain('PaperMC'))
    expect(wrapper.find('input[type="search"]').exists()).toBe(false)
    const paperMcCard = wrapper.findAll('li').find((card) => card.text().includes('PaperMC'))
    const licenseBadge = paperMcCard?.find('.badge')

    expect(licenseBadge?.text()).toBe(longLicenseLabel)
    expect(licenseBadge?.classes()).toEqual(
      expect.arrayContaining(['h-auto', 'max-w-full', 'whitespace-normal', 'font-mono']),
    )
  })

  it('renders license detail links with the current language prefix', async () => {
    vi.spyOn(licenseService, 'loadLicenses').mockResolvedValue([
      {
        slug: 'papermc',
        name: 'PaperMC',
        description: 'PaperMC project assets.',
        license: 'MIT',
      },
    ])
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        {
          path: '/:language(de-de|en-us)?/licenses',
          name: 'Licenses',
          component: LicenseIndexPage,
        },
        {
          path: '/:language(de-de|en-us)?/licenses/:slug',
          name: 'License details',
          component: { template: '' },
        },
      ],
    })
    await router.push('/de-de/licenses')
    await router.isReady()
    const i18n = createI18n({
      legacy: false,
      locale: 'en-US',
      messages: {
        'en-US': {
          licenses: {
            title: 'Licenses',
            description: 'Project licenses',
            loading: 'Loading',
            loadError: 'Could not load licenses',
            resultsCount: '{count} licenses',
          },
        },
      },
    })
    const wrapper = mount(LicenseIndexPage, {
      global: { plugins: [router, i18n], stubs: { Navbar: true, Footer: true } },
    })
    await flushPromises()

    expect(wrapper.get('a[href="/de-de/licenses/papermc"]').attributes('href')).toBe(
      '/de-de/licenses/papermc',
    )
  })

  it('keeps the license overview link in the current language', async () => {
    vi.spyOn(licenseService, 'loadLicenseDetails').mockResolvedValue({
      slug: 'papermc',
      name: 'PaperMC',
      description: 'PaperMC project assets.',
      license: 'MIT',
      licenseText: 'MIT License',
      additionalDocuments: [],
    })
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        {
          path: '/:language(de-de|en-us)?/licenses',
          name: 'Licenses',
          component: { template: '' },
        },
        {
          path: '/:language(de-de|en-us)?/licenses/:slug',
          name: 'License details',
          component: LicenseDetailPage,
        },
      ],
    })
    await router.push('/de-de/licenses/papermc')
    await router.isReady()
    const i18n = createI18n({
      legacy: false,
      locale: 'en-US',
      messages: {
        'en-US': {
          licenses: {
            backToOverview: 'Back to licenses',
            loading: 'Loading',
            loadError: 'Could not load license',
            licenseText: 'License text',
            copyLicenseText: 'Copy license text',
          },
        },
      },
    })
    const wrapper = mount(LicenseDetailPage, {
      global: {
        plugins: [router, i18n],
        stubs: {
          Navbar: true,
          Footer: true,
          AdditionalLicenseDocuments: true,
          LicenseIcon: true,
          RepositoryIcon: true,
        },
      },
    })
    await flushPromises()

    expect(wrapper.get('a.btn-ghost').attributes('href')).toBe('/de-de/licenses')
  })
})
