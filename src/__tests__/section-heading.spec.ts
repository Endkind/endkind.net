import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createI18n } from 'vue-i18n'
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

afterEach(() => {
  vi.unstubAllGlobals()
  document.getElementById('logs')?.remove()
  document.getElementById('contact')?.remove()
  window.history.replaceState({}, '', '/')
})

describe('section heading', () => {
  it('copies the current page URL with the section fragment', async () => {
    window.history.replaceState({}, '', '/de-de/privacy?view=full')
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
      global: { plugins: [i18n] },
    })

    await wrapper.get('button').trigger('click')

    expect(wrapper.find('h3').exists()).toBe(true)
    expect(wrapper.get('button').text()).toBe('#')
    expect(wrapper.get('button').classes()).toContain('btn')
    expect(wrapper.get('.flex').classes()).toContain('items-center')
    expect(wrapper.find('.flex').element.firstElementChild).toBe(wrapper.get('button').element)
    expect(writeText).toHaveBeenCalledWith(`${window.location.origin}/de-de/privacy?view=full#logs`)
    expect(window.location.hash).toBe('#logs')
    expect(section.scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' })
    expect(wrapper.get('[role="status"]').text()).toBe('Section link copied.')
  })

  it('disables smooth scrolling when reduced motion is preferred', async () => {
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
      global: { plugins: [i18n] },
    })

    await wrapper.get('button').trigger('click')

    expect(section.scrollIntoView).toHaveBeenCalledWith({ behavior: 'auto', block: 'start' })
  })

  it('announces when the browser cannot copy the section link', async () => {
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
      global: { plugins: [i18n] },
    })

    await wrapper.get('button').trigger('click')

    expect(wrapper.get('[role="status"]').text()).toBe('Could not copy the section link.')
    expect(window.location.hash).toBe('#contact')
  })
})
