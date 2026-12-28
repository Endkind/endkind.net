import { afterEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { defineComponent } from 'vue'
import { createI18n } from 'vue-i18n'
import { createRouter, createWebHistory } from 'vue-router'
import SectionHeading from '@components/SectionHeading.vue'

const i18n = createI18n({
  legacy: false,
  locale: 'en-US',
  messages: {
    'en-US': {
      common: {
        copySectionLink: 'Copy section link: {title}',
        sectionLinkCopied: 'Section link copied.',
        sectionLinkCopyFailed: 'Could not copy the section link.',
      },
    },
  },
})

function createTestRouter() {
  return createRouter({
    history: createWebHistory(),
    routes: [{ path: '/:pathMatch(.*)*', component: defineComponent({}) }],
  })
}

afterEach(() => {
  vi.unstubAllGlobals()
  document.getElementById('logs')?.remove()
  document.getElementById('contact')?.remove()
  window.history.replaceState({}, '', '/')
})

describe('section heading', () => {
  it('copies the current page URL with the section fragment', async () => {
    const router = createTestRouter()
    await router.push('/de-de/privacy?view=full')
    await router.isReady()
    const writeText = vi.fn<(text: string) => Promise<void>>().mockResolvedValue(undefined)
    vi.stubGlobal('navigator', { clipboard: { writeText } })
    vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({ matches: false }))
    const section = document.createElement('section')
    section.id = 'logs'
    section.scrollIntoView = vi.fn<(options?: ScrollIntoViewOptions) => void>()
    document.body.append(section)
    const wrapper = mount(SectionHeading, {
      props: { id: 'logs', title: 'Server log files', level: 3 },
      slots: { default: 'Server log files' },
      global: { plugins: [i18n, router] },
    })

    await wrapper.get('button').trigger('click')
    await flushPromises()

    expect(wrapper.find('h3').exists()).toBe(true)
    expect(wrapper.get('button').text()).toBe('#')
    expect(wrapper.get('button').classes()).toContain('btn')
    expect(wrapper.get('.flex').classes()).toContain('items-center')
    expect(wrapper.find('.flex').element.firstElementChild).toBe(wrapper.get('button').element)
    expect(writeText).toHaveBeenCalledWith(`${window.location.origin}/de-de/privacy?view=full#logs`)
    expect(window.location.hash).toBe('#logs')
    expect(router.currentRoute.value.hash).toBe('#logs')
    expect(section.scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' })
    expect(wrapper.get('[role="status"]').text()).toBe('Section link copied.')
  })

  it('disables smooth scrolling when reduced motion is preferred', async () => {
    const router = createTestRouter()
    await router.push('/')
    await router.isReady()
    vi.stubGlobal('navigator', {
      clipboard: {
        writeText: vi.fn<(text: string) => Promise<void>>().mockResolvedValue(undefined),
      },
    })
    vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({ matches: true }))
    const section = document.createElement('section')
    section.id = 'contact'
    section.scrollIntoView = vi.fn<(options?: ScrollIntoViewOptions) => void>()
    document.body.append(section)
    const wrapper = mount(SectionHeading, {
      props: { id: 'contact', title: 'Contact' },
      global: { plugins: [i18n, router] },
    })

    await wrapper.get('button').trigger('click')
    await flushPromises()

    expect(section.scrollIntoView).toHaveBeenCalledWith({ behavior: 'auto', block: 'start' })
    expect(router.currentRoute.value.hash).toBe('#contact')
  })

  it('announces when the browser cannot copy the section link', async () => {
    const router = createTestRouter()
    await router.push('/')
    await router.isReady()
    vi.stubGlobal('navigator', {
      clipboard: {
        writeText: vi
          .fn<(text: string) => Promise<void>>()
          .mockRejectedValue(new Error('Clipboard unavailable')),
      },
    })
    const wrapper = mount(SectionHeading, {
      props: { id: 'contact', title: 'Contact' },
      slots: { default: 'Contact' },
      global: { plugins: [i18n, router] },
    })

    await wrapper.get('button').trigger('click')
    await flushPromises()

    expect(wrapper.get('[role="status"]').text()).toBe('Could not copy the section link.')
    expect(window.location.hash).toBe('#contact')
    expect(router.currentRoute.value.hash).toBe('#contact')
  })
})
