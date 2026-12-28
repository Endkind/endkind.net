import { defineComponent, h, type Component } from 'vue'
import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import Centered from '@components/Layout/Centered.vue'
import Padded from '@components/Layout/Padded.vue'
import TableOfContents from '@components/Layout/TableOfContents/Default.vue'
import TableOfContentsCentered from '@components/Layout/TableOfContents/Centered.vue'
import TableOfContentsPadded from '@components/Layout/TableOfContents/Padded.vue'

const shellStub = defineComponent({ template: '<div><slot /></div>' })
const sectionNavigationStub = defineComponent({ template: '<nav />' })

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
  it('keeps the table-of-contents base unpadded and provides a separate padded variant', () => {
    const padded = mountLayout(Padded)
    const tableOfContents = mountLayout(TableOfContents, { groups: [], label: 'Contents' })
    const paddedTableOfContents = mountLayout(TableOfContentsPadded, {
      groups: [],
      label: 'Contents',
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
      props: { groups: [], label: 'Contents' },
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

    expect(grid.element.children).toHaveLength(2)
    expect(content.element.children).toHaveLength(2)
    expect(content.classes()).toContain('min-w-0')
    expect(content.find('header').text()).toBe('Page heading')
    expect(content.find('article').text()).toBe('Page body')

    tableOfContents.unmount()
  })

  it('keeps the centered document width and padding independent from the shared padded layout', () => {
    const centered = mountLayout(TableOfContentsCentered, { groups: [], label: 'Contents' })

    expect(centered.get('[data-toc-document]').classes()).toContain('max-w-5xl')
    expect(centered.get('[data-toc-document]').classes()).toContain('px-4')
    expect(centered.get('[data-toc-document]').classes()).toContain('pt-8')
    expect(centered.get('[data-toc-document]').classes()).toContain('lg:pt-12')
    expect(centered.get('[data-toc-document]').classes()).toContain('pb-4')
    expect(centered.get('[data-toc-document]').classes()).toContain('sm:pb-6')
    expect(centered.get('[data-toc-document]').classes()).toContain('lg:pb-8')
    expect(centered.get('[data-toc-document]').classes()).not.toContain('space-y-10')
    expect(centered.get('[data-toc-layout]').classes()).toContain('print:block')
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
