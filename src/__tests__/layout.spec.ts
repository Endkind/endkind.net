import { defineComponent, h, type Component } from 'vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import Centered from '@components/Layout/Centered.vue'
import Padded from '@components/Layout/Padded.vue'
import TableOfContents from '@components/Layout/TableOfContents/Default.vue'
import TableOfContentsCentered from '@components/Layout/TableOfContents/Centered.vue'
import TableOfContentsPadded from '@components/Layout/TableOfContents/Padded.vue'

const shellStub = defineComponent({ template: '<div><slot /></div>' })
const tableOfContentsShellStub = defineComponent({
  template:
    '<div class="layout-default"><nav class="navbar" /><main><slot /></main><footer /></div>',
})
const sectionNavigationStub = defineComponent({ template: '<nav />' })

afterEach(() => {
  vi.unstubAllGlobals()
})

function mountLayout(component: Component, props?: Record<string, unknown>) {
  return mount(component, {
    props,
    slots: { default: 'Page content' },
    global: {
      stubs: {
        Default: shellStub,
        DefaultLayout: shellStub,
        SectionNavigation: sectionNavigationStub,
      },
    },
  })
}

describe('page layouts', () => {
  it('updates the sticky table of contents height immediately when the footer moves', () => {
    let navbarBottom = 64
    let footerTop = window.innerHeight - 100
    let notifyResize: (() => void) | undefined
    const observedElements: Element[] = []

    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: ResizeObserverCallback) {
          notifyResize = () => callback([], this as unknown as ResizeObserver)
        }

        observe(element: Element) {
          observedElements.push(element)
        }

        disconnect() {}
      },
    )

    const tableOfContents = mount(TableOfContents, {
      props: { groups: [] },
      global: {
        stubs: {
          DefaultLayout: tableOfContentsShellStub,
          SectionNavigation: sectionNavigationStub,
        },
      },
      attachTo: document.body,
    })
    const navbar = tableOfContents.get('.navbar').element
    const content = tableOfContents.get('[data-toc-content]').element
    const footer = tableOfContents.get('footer').element

    Object.defineProperty(navbar, 'getBoundingClientRect', {
      configurable: true,
      value: () => ({ bottom: navbarBottom }) as DOMRect,
    })
    Object.defineProperty(footer, 'getBoundingClientRect', {
      configurable: true,
      value: () => ({ top: footerTop }) as DOMRect,
    })

    window.dispatchEvent(new Event('scroll'))

    const toc = tableOfContents.get('.table-of-contents')
    expect(toc.attributes('style')).toContain(
      `--table-of-contents-height: ${window.innerHeight - 164}px`,
    )

    expect(observedElements).toEqual(expect.arrayContaining([navbar, content, footer]))

    footerTop = window.innerHeight - 40
    notifyResize?.()
    expect(toc.attributes('style')).toContain(
      `--table-of-contents-height: ${window.innerHeight - 104}px`,
    )

    navbarBottom = 0
    window.dispatchEvent(new Event('scroll'))

    expect(toc.attributes('style')).toContain(
      `--table-of-contents-height: ${window.innerHeight - 40}px`,
    )

    tableOfContents.unmount()
  })

  it('keeps the table-of-contents base unpadded and provides a separate padded variant', () => {
    const padded = mountLayout(Padded)
    const tableOfContents = mountLayout(TableOfContents, { groups: [] })
    const paddedTableOfContents = mountLayout(TableOfContentsPadded, {
      groups: [],
    })

    expect(padded.get('.layout-padding').classes()).toEqual(
      expect.arrayContaining(['layout-padding', 'p-4', 'sm:p-6', 'lg:p-8']),
    )
    expect(tableOfContents.find('.layout-padding').exists()).toBe(false)
    expect(paddedTableOfContents.get('.layout-padding').classes()).toEqual(
      expect.arrayContaining(['layout-padding', 'p-4', 'sm:p-6', 'lg:p-8']),
    )
    expect(paddedTableOfContents.get('.layout-padding').classes()).toContain('pt-8')
    expect(paddedTableOfContents.get('.layout-padding').classes()).toContain('lg:pt-12')
    expect(paddedTableOfContents.get('.layout-padding').classes()).not.toContain('space-y-10')
    expect(tableOfContents.text()).toContain('Page content')

    padded.unmount()
    tableOfContents.unmount()
    paddedTableOfContents.unmount()
  })

  it('keeps all page slot elements together in the table-of-contents content column', () => {
    const tableOfContents = mount(TableOfContents, {
      props: { groups: [] },
      slots: {
        default: () => [h('header', 'Page heading'), h('article', 'Page body')],
      },
      global: {
        stubs: {
          DefaultLayout: shellStub,
          SectionNavigation: sectionNavigationStub,
        },
      },
    })

    const grid = tableOfContents.get('[data-toc-layout]')
    const content = tableOfContents.get('[data-toc-content]')

    expect(grid.classes()).toContain('print:block')
    expect(grid.element.children).toHaveLength(2)
    expect(content.element.children).toHaveLength(2)
    expect(content.classes()).toContain('min-w-0')
    expect(content.find('header').text()).toBe('Page heading')
    expect(content.find('article').text()).toBe('Page body')

    tableOfContents.unmount()
  })

  it('keeps the centered document width and padding independent from the shared padded layout', () => {
    const centered = mountLayout(TableOfContentsCentered, { groups: [] })

    expect(centered.get('[data-toc-document]').classes()).toContain('max-w-5xl')
    expect(centered.get('[data-toc-document]').classes()).toContain('px-4')
    expect(centered.get('[data-toc-document]').classes()).toContain('pt-8')
    expect(centered.get('[data-toc-document]').classes()).toContain('lg:pt-12')
    expect(centered.get('[data-toc-document]').classes()).toContain('pb-4')
    expect(centered.get('[data-toc-document]').classes()).toContain('sm:pb-6')
    expect(centered.get('[data-toc-document]').classes()).toContain('lg:pb-8')
    expect(centered.get('[data-toc-document]').classes()).not.toContain('space-y-10')
    expect(centered.find('.layout-padding').exists()).toBe(false)
    expect(centered.text()).toContain('Page content')

    centered.unmount()
  })

  it('uses the original centered license-page width and responsive padding', () => {
    const centered = mountLayout(Centered)

    expect(centered.get('[data-centered-content]').classes()).toEqual(
      expect.arrayContaining([
        'mx-auto',
        'w-full',
        'max-w-6xl',
        'space-y-8',
        'px-4',
        'py-10',
        'sm:px-6',
        'lg:px-8',
      ]),
    )
    expect(centered.find('.layout-padding').exists()).toBe(false)
    expect(centered.text()).toContain('Page content')

    centered.unmount()
  })
})
