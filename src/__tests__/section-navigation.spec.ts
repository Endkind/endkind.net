import { afterEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { defineComponent, nextTick } from 'vue'
import { createI18n } from 'vue-i18n'
import { createRouter, createWebHistory } from 'vue-router'
import SectionNavigation from '@components/SectionNavigation.vue'
import type { SectionNavigationGroup } from '@components/SectionNavigation/types'

const i18n = createI18n({
  legacy: false,
  locale: 'en-US',
  messages: {
    'en-US': {
      common: {
        openSectionGroup: 'Open subsections of {title}',
        closeSectionGroup: 'Close subsections of {title}',
      },
      navbar: { navigationDivider: 'Navigation divider' },
      sections: {
        groupOne: 'Group one',
        groupTwo: 'Group two',
        main: 'Main section',
        nested: 'Nested section',
        detail: 'Nested detail',
        deepest: 'Deepest section',
        other: 'Another section',
      },
    },
  },
})

const TestIcon = defineComponent({ template: '<svg />' })
const TestPage = defineComponent({})
const groups: readonly SectionNavigationGroup[] = [
  {
    titleKey: 'sections.groupOne',
    entries: [
      {
        id: '#root',
        titleKey: 'sections.main',
        children: [
          {
            id: 'child',
            titleKey: 'sections.nested',
            children: [
              {
                id: 'grandchild',
                titleKey: 'sections.detail',
                children: [{ id: 'great-grandchild', titleKey: 'sections.deepest' }],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    titleKey: 'sections.groupTwo',
    entries: [{ id: 'other', titleKey: 'sections.other', icon: { heroicon: TestIcon } }],
  },
]

const targets: HTMLElement[] = []

async function createTestRouter() {
  const router = createRouter({
    history: createWebHistory(),
    routes: [{ path: '/:pathMatch(.*)*', component: TestPage }],
  })
  await router.push('/')
  await router.isReady()
  return router
}

function addTarget(id: string, initialTop: number) {
  const target = document.createElement('section')
  target.id = id
  let top = initialTop
  Object.defineProperty(target, 'getBoundingClientRect', {
    value: () => ({ top, bottom: top + 20 }) as DOMRect,
  })
  Object.defineProperty(target, 'setTop', { value: (nextTop: number) => (top = nextTop) })
  document.body.append(target)
  targets.push(target)
  return target as HTMLElement & { setTop: (nextTop: number) => void }
}

afterEach(() => {
  targets.splice(0).forEach((target) => target.remove())
  vi.restoreAllMocks()
  window.history.replaceState({}, '', '/')
})

describe('section navigation', () => {
  it('supports hash and id targets, optional icons, and manually expanded child links', async () => {
    const router = await createTestRouter()
    const root = addTarget('root', 0)
    const child = addTarget('child', 500)
    const grandchild = addTarget('grandchild', 750)
    const greatGrandchild = addTarget('great-grandchild', 900)
    const other = addTarget('other', 1000)

    const wrapper = mount(SectionNavigation, {
      props: { groups, label: 'Contents' },
      global: { plugins: [i18n, router] },
      attachTo: document.body,
    })
    await nextTick()

    expect(wrapper.get('[data-section-navigation]').attributes('aria-label')).toBe('Contents')
    expect(wrapper.get('a[href="#root"]').attributes('aria-current')).toBe('location')
    expect(
      wrapper.find('[data-section-navigation-entry="root"] [data-active-indicator]').exists(),
    ).toBe(true)
    expect(wrapper.get('a[href="#child"]').isVisible()).toBe(false)
    const rootToggle = wrapper.get('[data-section-navigation-toggle]')
    expect(wrapper.find(`#${rootToggle.attributes('aria-controls')}`).exists()).toBe(true)
    expect(wrapper.find('[data-section-icon]').exists()).toBe(true)
    expect(wrapper.findAll('[role="separator"]')).toHaveLength(1)
    expect(rootToggle.classes()).toContain('min-h-8')
    expect(rootToggle.classes()).not.toContain('btn')
    expect(
      wrapper.findAll('[data-section-navigation-group] h3').map((heading) => heading.text()),
    ).toEqual(['Group one', 'Group two'])

    root.scrollIntoView = vi.fn<(options?: ScrollIntoViewOptions) => void>()
    await wrapper.get('a[href="#root"]').trigger('click')
    await flushPromises()
    expect(root.scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' })
    expect(window.location.hash).toBe('#root')
    expect(router.currentRoute.value.hash).toBe('#root')
    expect(wrapper.get('a[href="#child"]').isVisible()).toBe(false)

    await rootToggle.trigger('click')
    expect(rootToggle.attributes('aria-expanded')).toBe('true')
    expect(wrapper.get('a[href="#child"]').isVisible()).toBe(true)
    await wrapper
      .get('[data-section-navigation-entry="child"] [data-section-navigation-toggle]')
      .trigger('click')
    expect(wrapper.get('a[href="#grandchild"]').isVisible()).toBe(true)
    await wrapper
      .get('[data-section-navigation-entry="grandchild"] [data-section-navigation-toggle]')
      .trigger('click')
    expect(wrapper.get('a[href="#great-grandchild"]').isVisible()).toBe(true)

    root.setTop(1000)
    child.setTop(1100)
    grandchild.setTop(1200)
    greatGrandchild.setTop(1300)
    other.setTop(-100)
    window.dispatchEvent(new Event('scroll'))
    await nextTick()

    expect(rootToggle.attributes('aria-expanded')).toBe('false')
    expect(wrapper.get('a[href="#great-grandchild"]').isVisible()).toBe(false)
    wrapper.unmount()
  })

  it('does not open ancestors during a table-of-contents jump but still opens them on scroll', async () => {
    const router = await createTestRouter()
    const root = addTarget('root', 0)
    const child = addTarget('child', 500)
    const grandchild = addTarget('grandchild', 750)
    const greatGrandchild = addTarget('great-grandchild', 900)
    addTarget('other', 1000)

    const wrapper = mount(SectionNavigation, {
      props: { groups, label: 'Contents' },
      global: { plugins: [i18n, router] },
      attachTo: document.body,
    })
    await nextTick()

    await wrapper
      .get('[data-section-navigation-entry="root"] [data-section-navigation-toggle]')
      .trigger('click')
    await wrapper
      .get('[data-section-navigation-entry="child"] [data-section-navigation-toggle]')
      .trigger('click')
    await wrapper
      .get('[data-section-navigation-entry="grandchild"] [data-section-navigation-toggle]')
      .trigger('click')

    greatGrandchild.scrollIntoView = vi.fn<(options?: ScrollIntoViewOptions) => void>()
    vi.useFakeTimers()
    try {
      await wrapper.get('a[href="#great-grandchild"]').trigger('click')
      await flushPromises()
      expect(router.currentRoute.value.hash).toBe('#great-grandchild')
      root.setTop(-500)
      child.setTop(-250)
      grandchild.setTop(0)
      greatGrandchild.setTop(150)
      window.dispatchEvent(new Event('scroll'))
      await nextTick()

      expect(wrapper.get('a[href="#great-grandchild"]').attributes('aria-current')).toBe('location')
      expect(
        wrapper
          .findAll('[data-section-navigation-toggle]')
          .every((toggle) => toggle.attributes('aria-expanded') === 'false'),
      ).toBe(true)
      expect(wrapper.get('a[href="#great-grandchild"]').isVisible()).toBe(false)

      await vi.advanceTimersByTimeAsync(151)
      root.setTop(-500)
      child.setTop(-250)
      grandchild.setTop(0)
      greatGrandchild.setTop(500)
      window.dispatchEvent(new Event('scroll'))
      await nextTick()

      expect(
        wrapper
          .get('[data-section-navigation-entry="root"] [data-section-navigation-toggle]')
          .attributes('aria-expanded'),
      ).toBe('true')
      expect(
        wrapper
          .get('[data-section-navigation-entry="child"] [data-section-navigation-toggle]')
          .attributes('aria-expanded'),
      ).toBe('true')
    } finally {
      wrapper.unmount()
      vi.useRealTimers()
    }
  })

  it('automatically opens active ancestors and closes them after scrolling away', async () => {
    const router = await createTestRouter()
    const root = addTarget('root', -100)
    const child = addTarget('child', 500)
    const grandchild = addTarget('grandchild', 1000)
    const greatGrandchild = addTarget('great-grandchild', 1000)
    const other = addTarget('other', 1000)

    const wrapper = mount(SectionNavigation, {
      props: { groups, label: 'Contents' },
      global: { plugins: [i18n, router] },
      attachTo: document.body,
    })
    await nextTick()

    expect(wrapper.get('a[href="#child"]').isVisible()).toBe(false)
    root.setTop(-400)
    child.setTop(500)
    greatGrandchild.setTop(50)
    window.dispatchEvent(new Event('scroll'))
    await nextTick()

    expect(wrapper.get('a[href="#great-grandchild"]').attributes('aria-current')).toBe('location')
    expect(wrapper.get('[data-section-navigation-toggle]').attributes('aria-expanded')).toBe('true')
    const childToggle = wrapper.get(
      '[data-section-navigation-entry="child"] [data-section-navigation-toggle]',
    )
    const grandchildToggle = wrapper.get(
      '[data-section-navigation-entry="grandchild"] [data-section-navigation-toggle]',
    )
    expect(childToggle.attributes('aria-expanded')).toBe('true')
    expect(grandchildToggle.attributes('aria-expanded')).toBe('true')

    root.setTop(1000)
    child.setTop(1100)
    grandchild.setTop(1200)
    greatGrandchild.setTop(1300)
    other.setTop(-100)
    window.dispatchEvent(new Event('scroll'))
    await nextTick()

    expect(wrapper.get('[data-section-navigation-toggle]').attributes('aria-expanded')).toBe(
      'false',
    )
    expect(childToggle.attributes('aria-expanded')).toBe('false')
    expect(grandchildToggle.attributes('aria-expanded')).toBe('false')
    expect(wrapper.get('a[href="#great-grandchild"]').isVisible()).toBe(false)
    wrapper.unmount()
  })
})
