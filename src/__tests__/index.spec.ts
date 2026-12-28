import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import Index from '../pages/Index.vue'

describe('index page', () => {
  it('keeps the footer at the bottom of the full-height page', () => {
    const wrapper = mount(Index, {
      global: {
        stubs: {
          Footer: { template: '<footer data-test="footer" />' },
          Navbar: { template: '<nav data-test="navbar" />' },
        },
      },
    })

    const page = wrapper.get('.index-page')

    expect(page.classes()).toEqual(expect.arrayContaining(['flex', 'min-h-dvh', 'flex-col']))
    expect(page.findAll('[data-test="footer"]')).toHaveLength(1)
    expect(page.findAll('[data-test="navbar"]')).toHaveLength(1)
    expect(page.find('.layout-padding').classes()).toEqual(
      expect.arrayContaining(['p-4', 'sm:p-6', 'lg:p-8']),
    )
  })
})
