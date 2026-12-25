import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { defineComponent, h, ref } from 'vue'
import { createMemoryHistory, createRouter, RouterView, type Router } from 'vue-router'
import { CpuChipIcon } from '@heroicons/vue/24/outline'
import Navbar from '@components/Navbar.vue'
import { defaultNavigation } from '@config/navigation'
import { defaultSiteFavicon, defaultSiteName } from '@config/site'
import { getLanguageBySlug } from '@config/language'
import { availableThemes } from '@/composables/useTheme'
import { i18n, loadLanguagePair, setActiveLanguage } from '@/i18n'
import { selectTheme } from '@/composables/useTheme'
import { useNavigation } from '@/composables/useNavigation'
import { useNavigationStore } from '@/stores/navigation'
import type { NavigationItem } from '@/types/navigation'

const metadataNavigation = [
  { label: 'No icon', href: 'https://example.test/docs' },
  {
    label: 'Heroicon',
    to: { name: 'Docker - Folia' },
    icon: { heroicon: CpuChipIcon },
  },
  {
    label: 'Simple icon',
    href: 'https://example.test/community',
    icon: { simpleIcon: { title: 'Example', path: 'M12 12' } },
  },
] as const satisfies readonly NavigationItem[]

const runtimeNavigation = [
  { label: 'Runtime override', href: 'https://example.test/runtime' },
] as const satisfies readonly NavigationItem[]

const unavailableRouteNavigation = [
  { label: 'Unavailable destination', to: { name: 'not-registered' } },
  { label: 'Unmatched path', to: '/missing' },
  {
    label: 'Unavailable group',
    children: [{ label: 'Unavailable child', to: { name: 'also-not-registered' } }],
  },
  {
    label: 'Unavailable linked group',
    to: { name: 'missing-group-route' },
    children: [{ label: 'Available child', to: { name: 'Docker - Folia' } }],
  },
] as const satisfies readonly NavigationItem[]

const nestedNavigation = [
  {
    label: 'Projects',
    children: [
      {
        label: 'Resources',
        children: [
          { label: 'Current route', to: { name: 'nested' } },
          { label: 'External resource', href: 'https://example.test/resource' },
          { label: 'Nested route', to: { name: 'Docker - Folia' } },
        ],
      },
    ],
  },
] as const satisfies readonly NavigationItem[]

const EmptyOverridePage = defineComponent({
  setup() {
    const { setNavigation } = useNavigation()
    setNavigation([])
    return () => h('div', [h(Navbar)])
  },
})

const RuntimeOverridePage = defineComponent({
  setup() {
    const { setNavigation, clearNavigation } = useNavigation()
    setNavigation(runtimeNavigation)
    return () =>
      h('div', [
        h(Navbar),
        h('button', { 'data-test': 'clear-override', onClick: clearNavigation }, 'Clear'),
      ])
  },
})

const CustomNavbarPage = defineComponent({
  setup: () => () =>
    h(
      Navbar,
      { siteName: 'Custom site' },
      { actions: () => h('button', { 'data-test': 'action-slot' }, 'Action') },
    ),
})

const FoliaPage = defineComponent({
  setup() {
    const autoOpenActiveMenu = ref(true)
    return () =>
      h('div', [
        h(Navbar, { autoOpenActiveMenu: autoOpenActiveMenu.value }),
        h(
          'button',
          { 'data-test': 'disable-auto-open', onClick: () => (autoOpenActiveMenu.value = false) },
          'Disable automatic menu opening',
        ),
      ])
  },
})

const Host = defineComponent({
  setup: () => () => h(RouterView),
})

function createTestRouter() {
  const Page = defineComponent({ setup: () => () => h('div', [h(Navbar)]) })

  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', name: 'index', component: Page },
      { path: '/docker', name: 'Docker', component: Page },
      { path: '/docker/folia', name: 'Docker - Folia', component: FoliaPage },
      { path: '/docker/papermc', name: 'Docker - PaperMC', component: Page },
      { path: '/docker/velocity', name: 'Docker - Velocity', component: Page },
      { path: '/docker/waterfall', name: 'Docker - Waterfall', component: Page },
      { path: '/nested', name: 'nested', component: Page, meta: { navigation: nestedNavigation } },
      { path: '/custom', name: 'custom', component: CustomNavbarPage },
      { path: '/meta', name: 'meta', component: Page, meta: { navigation: metadataNavigation } },
      {
        path: '/unavailable-routes',
        name: 'unavailable-routes',
        component: Page,
        meta: { navigation: unavailableRouteNavigation },
      },
      {
        path: '/runtime',
        name: 'runtime',
        component: RuntimeOverridePage,
        meta: { navigation: metadataNavigation },
      },
      {
        path: '/empty',
        name: 'empty',
        component: EmptyOverridePage,
        meta: { navigation: metadataNavigation },
      },
    ],
  })
}

describe('navigation', () => {
  let router: Router
  let wrapper: VueWrapper

  beforeEach(async () => {
    const language = getLanguageBySlug('en-us')!
    await loadLanguagePair(language)
    setActiveLanguage(language)
    selectTheme('system')
    const pinia = createPinia()
    setActivePinia(pinia)
    router = createTestRouter()
    await router.push('/')
    await router.isReady()
    wrapper = mount(Host, {
      attachTo: document.body,
      global: { plugins: [pinia, i18n, router] },
    })
    await flushPromises()
  })

  it('shows default theme and language actions with keyboard and outside-click closing', async () => {
    expect(wrapper.find('[data-action-dropdown="theme"]').exists()).toBe(true)
    expect(wrapper.find('[data-action-dropdown="language"]').exists()).toBe(true)

    const themeTrigger = wrapper.find('[data-action-dropdown="theme"] > button')
    await themeTrigger.trigger('click')
    expect(wrapper.findAll('[role="menuitemradio"]')).toHaveLength(availableThemes.length + 1)
    const systemTheme = wrapper.find('[data-action-dropdown="theme"] [role="menuitemradio"]')
    await systemTheme.trigger('keydown', { key: 'ArrowDown' })
    expect(document.activeElement).toBe(
      wrapper.findAll('[data-action-dropdown="theme"] [role="menuitemradio"]')[1]?.element,
    )

    const darkTheme = wrapper
      .findAll('[role="menuitemradio"]')
      .find((item) => item.text().includes('Dark'))
    expect(darkTheme).toBeDefined()
    await darkTheme!.trigger('click')
    expect(window.localStorage.getItem('endkind-theme')).toBe('dark')
    expect(wrapper.find('[data-action-dropdown="theme"] [role="menu"]').exists()).toBe(false)

    const languageTrigger = wrapper.find('[data-action-dropdown="language"] > button')
    await languageTrigger.trigger('click')
    expect(
      wrapper.find('[data-action-dropdown="language"] [aria-label="DE-DE Deutsch"]').exists(),
    ).toBe(true)
    expect(wrapper.find('[data-action-dropdown="theme"] [role="menu"]').exists()).toBe(false)

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await flushPromises()
    expect(wrapper.find('[data-action-dropdown="language"] [role="menu"]').exists()).toBe(false)

    await languageTrigger.trigger('click')
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    await flushPromises()
    expect(wrapper.find('[data-action-dropdown="language"] [role="menu"]').exists()).toBe(false)
  })

  it('lets a page-provided actions slot replace the default controllers', async () => {
    await router.push('/custom')
    await flushPromises()

    expect(wrapper.find('[data-test="action-slot"]').exists()).toBe(true)
    expect(wrapper.find('[data-action-dropdown="theme"]').exists()).toBe(false)
    expect(wrapper.find('[data-action-dropdown="language"]').exists()).toBe(false)
  })

  it('opens local search by shortcut, updates results while typing, and navigates the selected route', async () => {
    const searchTrigger = wrapper.find('[data-search-trigger="desktop"]')
    expect(searchTrigger.exists()).toBe(true)

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }))
    await flushPromises()

    const dialog = wrapper.find('[role="dialog"]')
    const input = dialog.find<HTMLInputElement>('input[type="search"]')
    expect(dialog.exists()).toBe(true)
    expect(document.activeElement).toBe(input.element)

    await input.setValue('docker')
    await flushPromises()
    expect(dialog.findAll('[role="option"]')).toHaveLength(5)
    expect(dialog.find('[role="option"][aria-selected="true"]').text()).toContain('Docker')

    await input.trigger('keydown', { key: 'ArrowDown' })
    expect(dialog.findAll('[role="option"][aria-selected="true"]')).toHaveLength(1)
    await input.trigger('keydown', { key: 'Enter' })
    await flushPromises()

    expect(router.currentRoute.value.name).toBe('Docker - Folia')
    expect(wrapper.find('[role="dialog"]').exists()).toBe(false)
  })

  it('opens from the desktop search button and returns focus there after Escape', async () => {
    const searchTrigger = wrapper.find('[data-search-trigger="desktop"]')
    await searchTrigger.trigger('click')
    await flushPromises()
    expect(wrapper.find('[role="dialog"]').exists()).toBe(true)

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await flushPromises()
    expect(wrapper.find('[role="dialog"]').exists()).toBe(false)
    expect(document.activeElement).toBe(searchTrigger.element)
  })

  it('opens search from the mobile drawer and restores focus to its hamburger on close', async () => {
    const menuButton = wrapper.find('.navbar-start > button')
    await menuButton.trigger('click')
    await flushPromises()

    const mobileSearch = wrapper.find('[data-search-trigger="mobile"]')
    expect(mobileSearch.exists()).toBe(true)
    await mobileSearch.trigger('click')
    await flushPromises()

    const dialog = wrapper.find('[role="dialog"]')
    expect(dialog.exists()).toBe(true)
    expect(document.activeElement).toBe(dialog.find('input[type="search"]').element)
    await dialog.find('button[aria-label="Close search"]').trigger('click')
    await flushPromises()

    expect(wrapper.find('[role="dialog"]').exists()).toBe(false)
    expect(document.activeElement).toBe(menuButton.element)
  })

  afterEach(() => {
    wrapper.unmount()
  })

  it('configures the requested navigation variants and shared Docker destinations', async () => {
    expect(defaultSiteName).toBe('Endkind Ender')
    expect(defaultSiteFavicon).toBe('/favicon.png')
    expect(defaultNavigation.map((item) => item.label)).toEqual([
      'Startseite',
      'Docker',
      'Docker (nur Menü)',
      'GitHub',
    ])

    const linkedDockerGroup = defaultNavigation[1]
    const menuOnlyDockerGroup = defaultNavigation[2]
    expect(
      linkedDockerGroup && 'to' in linkedDockerGroup ? linkedDockerGroup.to : undefined,
    ).toEqual({ name: 'Docker' })
    expect(linkedDockerGroup && 'children' in linkedDockerGroup).toBe(true)
    expect(menuOnlyDockerGroup && 'to' in menuOnlyDockerGroup).toBe(false)
    expect(menuOnlyDockerGroup && 'children' in menuOnlyDockerGroup).toBe(true)

    if (
      !linkedDockerGroup ||
      !('children' in linkedDockerGroup) ||
      !menuOnlyDockerGroup ||
      !('children' in menuOnlyDockerGroup)
    ) {
      throw new Error('Expected both Docker navigation groups to contain children')
    }

    const linkedChildren = linkedDockerGroup.children.filter((item) => !('type' in item))
    const menuOnlyChildren = menuOnlyDockerGroup.children.filter((item) => !('type' in item))
    expect(menuOnlyChildren).toEqual(linkedChildren)
    expect(linkedDockerGroup.children.map((item) => item.label ?? '')).toEqual([
      'PaperMC',
      'Folia',
      'Proxys',
      'Waterfall',
      'Velocity',
    ])
    expect(
      menuOnlyDockerGroup.children.map((item) => ('label' in item ? item.label : undefined)),
    ).toEqual(['PaperMC', 'Folia', undefined, 'Waterfall', 'Velocity'])

    const github = defaultNavigation[3]
    expect(github && 'href' in github ? github.href : undefined).toBe('https://github.com/Endkind')

    const drawer = wrapper.find('.drawer-side aside')
    const desktopMenu = wrapper.find('.navbar-center')
    await wrapper.find('.navbar-start > button').trigger('click')
    await drawer.find('button[aria-label="Open Docker menu"]').trigger('click')
    expect(drawer.findAll('[data-menu-list="submenu"] a[href^="/docker/"]')).toHaveLength(4)
    expect(drawer.findAll('[role="separator"]')).toHaveLength(1)
    expect(wrapper.findAll('[role="separator"][aria-label="Proxies"]')).toHaveLength(1)
    await drawer.find('[data-navigation-back]').trigger('click')
    await drawer.find('button[aria-label="Open Docker (menu only) menu"]').trigger('click')
    expect(drawer.findAll('[role="separator"]')).toHaveLength(1)

    await desktopMenu.find('button[aria-label="Open Docker menu"]').trigger('click')
    const linkedToggle = desktopMenu.find('button[aria-label="Close Docker menu"]')
    await desktopMenu.find('button[aria-label="Open Docker (menu only) menu"]').trigger('click')
    expect(linkedToggle.attributes('aria-expanded')).toBe('false')
    expect(desktopMenu.findAll('[data-menu-bridge]')).toHaveLength(1)

    await drawer.find('[data-navigation-back]').trigger('click')
    await wrapper.find('.navbar-start > button').trigger('click')
    await desktopMenu.find('button[aria-label="Close Docker (menu only) menu"]').trigger('click')

    const destinations = [
      { path: '/docker/folia', name: 'Docker - Folia' },
      { path: '/docker/papermc', name: 'Docker - PaperMC' },
      { path: '/docker/velocity', name: 'Docker - Velocity' },
      { path: '/docker/waterfall', name: 'Docker - Waterfall' },
    ]

    expect(wrapper.findAll('a[href="https://github.com/Endkind"]')).toHaveLength(2)
    for (const destination of destinations) {
      expect(router.resolve({ name: destination.name }).path).toBe(destination.path)
      await router.push(destination.path)
      await flushPromises()
      expect(router.currentRoute.value.name).toBe(destination.name)
      expect(wrapper.findAll('.navbar-center [data-active-indicator]')).toHaveLength(1)
    }
  })

  it('links the website identity home and keeps split-dropdown navigation separate in the drawer', async () => {
    const siteLink = wrapper.find('.site-home-link')
    expect(siteLink.attributes('href')).toBe('/')
    expect(siteLink.text()).toContain('Endkind Ender')
    expect(siteLink.find('img').attributes('src')).toBe('/favicon.png')

    await router.push('/docker/folia')
    await flushPromises()
    expect(siteLink.find('img').attributes('src')).toBe('/favicon.png')

    const drawerToggle = wrapper.find('.navbar-start > button')
    await drawerToggle.trigger('click')
    await flushPromises()

    const drawer = wrapper.find('.drawer-side aside')
    expect(drawer.attributes('data-navigation-view-depth')).toBe('1')
    expect(drawer.find('[data-search-trigger="mobile"]').exists()).toBe(true)
    expect(drawer.find('[data-navigation-back]').text()).toContain('Back')
    expect(drawer.find('a[href="/docker/folia"]').exists()).toBe(true)
    await drawer.find('[data-navigation-back]').trigger('click')
    await flushPromises()
    expect(drawer.attributes('data-navigation-view-depth')).toBe('0')
    expect(router.currentRoute.value.name).toBe('Docker - Folia')
    expect(drawer.find('[data-navigation-id="root.1"] [data-navigation-toggle]').element).toBe(
      document.activeElement,
    )
    expect(drawerToggle.attributes('aria-expanded')).toBe('true')

    await drawer.find('a[href="/docker"]').trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.name).toBe('Docker')
    expect(drawerToggle.attributes('aria-expanded')).toBe('false')
  })

  it('keeps the existing mobile navigation and closes it after selecting a route', async () => {
    const drawer = wrapper.find('.drawer-side aside')
    const drawerInput = wrapper.find<HTMLInputElement>('input.drawer-toggle')
    const toggle = wrapper.find('.navbar-start button')

    expect(toggle.classes()).toContain('lg:hidden')
    expect(wrapper.find('.navbar-center').classes()).toContain('hidden')
    expect(wrapper.find('.navbar-end').exists()).toBe(true)
    expect(drawerInput.element.checked).toBe(false)
    expect(toggle.attributes('aria-expanded')).toBe('false')

    await toggle.trigger('click')
    await flushPromises()
    expect(drawerInput.element.checked).toBe(true)
    expect(toggle.attributes('aria-expanded')).toBe('true')

    await drawer.find('button[aria-label="Open Docker menu"]').trigger('click')
    await drawer.find('a[href="/docker/folia"]').trigger('click')
    await flushPromises()

    expect(router.currentRoute.value.name).toBe('Docker - Folia')
    expect(drawerInput.element.checked).toBe(false)
    expect(toggle.attributes('aria-expanded')).toBe('false')
  })

  it('renders route metadata links with no icon and both supported icon providers', async () => {
    await router.push('/meta')
    await flushPromises()

    const links = wrapper.findAll('.drawer-side aside a')
    expect(links.map((link) => link.text())).toEqual(['No icon', 'Heroicon', 'Simple icon'])
    expect(links[0]?.find('svg').exists()).toBe(false)
    expect(links[1]?.find('svg').exists()).toBe(true)
    expect(wrapper.find('svg[aria-label="Example"]').exists()).toBe(true)
    expect(links[0]?.attributes('href')).toBe('https://example.test/docs')
    expect(links[2]?.attributes('href')).toBe('https://example.test/community')
  })

  it('renders unavailable destinations as inactive without throwing', async () => {
    await router.push('/unavailable-routes')
    await flushPromises()

    const drawer = wrapper.find('.drawer-side aside')
    expect(drawer.text()).toContain('Unavailable destination')
    expect(drawer.text()).toContain('Unmatched path')
    expect(drawer.text()).toContain('Unavailable group')
    expect(drawer.text()).toContain('Unavailable linked group')
    expect(drawer.find('a[href="/missing"]').exists()).toBe(false)
    expect(drawer.find('a[aria-current="page"]').exists()).toBe(false)
    expect(wrapper.find('.navbar-center [data-active-indicator]').exists()).toBe(false)

    await drawer.find('button[aria-label="Open Unavailable group menu"]').trigger('click')
    await flushPromises()
    expect(drawer.text()).toContain('Unavailable child')
    await drawer.find('[data-navigation-back]').trigger('click')
    await flushPromises()

    await drawer.find('button[aria-label="Open Unavailable linked group menu"]').trigger('click')
    await flushPromises()
    expect(drawer.find('a[href="/docker/folia"]').exists()).toBe(true)
  })

  it('prioritizes runtime overrides, honors an empty override, and resets on page leave', async () => {
    await router.push('/runtime')
    await flushPromises()
    expect(wrapper.findAll('.drawer-side aside a').map((link) => link.text())).toEqual([
      'Runtime override',
    ])

    await router.push('/meta')
    await flushPromises()
    expect(wrapper.findAll('.drawer-side aside a').map((link) => link.text())).toEqual([
      'No icon',
      'Heroicon',
      'Simple icon',
    ])

    await router.push('/empty')
    await flushPromises()
    expect(wrapper.findAll('.drawer-side aside a')).toHaveLength(0)
  })

  it('allows the setting component to withdraw its override', async () => {
    await router.push('/runtime')
    await flushPromises()
    await wrapper.find('[data-test="clear-override"]').trigger('click')
    await flushPromises()

    expect(wrapper.findAll('.drawer-side aside a').map((link) => link.text())).toEqual([
      'No icon',
      'Heroicon',
      'Simple icon',
    ])
  })

  it('does not let an old owner clear a newer override', () => {
    const store = useNavigationStore()
    const oldOwner = Symbol('old-page')
    const newOwner = Symbol('new-page')
    const oldNavigation: readonly NavigationItem[] = [{ label: 'Old', href: 'https://old.test' }]
    const newNavigation: readonly NavigationItem[] = [{ label: 'New', href: 'https://new.test' }]

    store.setOverride(oldOwner, oldNavigation)
    store.setOverride(newOwner, newNavigation)
    store.clearOverride(oldOwner)

    expect(store.override?.items).toBe(newNavigation)
  })

  it('opens the deepest active group in the drawer and restores focus when going back', async () => {
    await router.push('/nested')
    await flushPromises()

    await wrapper.find('.navbar-start > button').trigger('click')
    await flushPromises()
    const drawer = wrapper.find('.drawer-side aside')
    expect(drawer.attributes('data-navigation-view-depth')).toBe('2')
    expect(drawer.find('a[href="/nested"]').attributes('aria-current')).toBe('page')
    expect(drawer.find('a[href="https://example.test/resource"]').exists()).toBe(true)
    expect(drawer.find('a[href="/docker/folia"]').exists()).toBe(true)

    const back = drawer.find('[data-navigation-back]')
    await back.trigger('click')
    await flushPromises()
    expect(drawer.attributes('data-navigation-view-depth')).toBe('1')
    expect(drawer.find('[data-navigation-id="root.0.0"] [data-navigation-toggle]').element).toBe(
      document.activeElement,
    )

    await drawer.find('[data-navigation-back]').trigger('click')
    await flushPromises()
    expect(drawer.attributes('data-navigation-view-depth')).toBe('0')
  })

  it('supports disabling automatic active-menu opening for each drawer opening', async () => {
    await router.push('/docker/folia')
    await flushPromises()
    const drawer = wrapper.find('.drawer-side aside')
    const menuButton = wrapper.find('.navbar-start > button')

    await menuButton.trigger('click')
    await flushPromises()
    expect(drawer.attributes('data-navigation-view-depth')).toBe('1')
    await drawer.find('[data-navigation-back]').trigger('click')
    await flushPromises()
    expect(drawer.attributes('data-navigation-view-depth')).toBe('0')
    expect(router.currentRoute.value.path).toBe('/docker/folia')

    await wrapper.find('[data-test="disable-auto-open"]').trigger('click')
    await menuButton.trigger('click')
    await menuButton.trigger('click')
    await flushPromises()
    expect(drawer.attributes('data-navigation-view-depth')).toBe('0')
    expect(drawer.find('a[href="/"]').exists()).toBe(true)
  })

  it('uses the configured site name by default and supports an actions slot', async () => {
    expect(wrapper.find('.navbar-start').text()).toContain(defaultSiteName)

    await router.push('/custom')
    await flushPromises()

    expect(wrapper.find('.navbar-start').text()).toContain('Custom site')
    expect(wrapper.find('[data-test="action-slot"]').text()).toBe('Action')
  })

  it('opens desktop menus on hover and suppresses reopening after Escape', async () => {
    const desktopGroup = wrapper.find('.navbar-center [data-navigation-entry]')
    const toggle = desktopGroup.find('[data-navigation-toggle]')

    await desktopGroup.trigger('pointerenter')
    expect(toggle.attributes('aria-expanded')).toBe('true')

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await flushPromises()
    expect(toggle.attributes('aria-expanded')).toBe('false')

    await toggle.trigger('click')
    await toggle.trigger('click')
    expect(toggle.attributes('aria-expanded')).toBe('false')

    await desktopGroup.trigger('pointerleave', { relatedTarget: document.body })
    await desktopGroup.trigger('pointerenter')
    expect(toggle.attributes('aria-expanded')).toBe('true')
  })

  it('keeps only one desktop dropdown open on a menu level and marks the first active group', async () => {
    await router.push('/docker/folia')
    await flushPromises()

    const desktopGroups = wrapper.findAll('.navbar-center [data-navigation-entry]')
    const linkedGroup = desktopGroups[0]
    const menuOnlyGroup = desktopGroups[1]
    expect(linkedGroup?.attributes('data-active-route')).toBe('true')
    expect(menuOnlyGroup?.attributes('data-active-route')).toBeUndefined()
    expect(wrapper.findAll('.navbar-center [data-active-indicator]')).toHaveLength(1)

    await linkedGroup?.trigger('pointerenter', { pointerType: 'mouse' })
    await menuOnlyGroup?.trigger('pointerenter', { pointerType: 'mouse' })
    expect(wrapper.findAll('.navbar-center [data-menu-bridge]')).toHaveLength(1)
    expect(linkedGroup?.find('[data-navigation-toggle]').attributes('aria-expanded')).toBe('false')
    expect(menuOnlyGroup?.find('[data-navigation-toggle]').attributes('aria-expanded')).toBe('true')
    expect(wrapper.findAll('.navbar-center [data-active-indicator]')).toHaveLength(1)
  })

  it('keeps a hovered submenu reachable through the bridge without clicking', async () => {
    const desktopGroup = wrapper.find('.navbar-center [data-navigation-entry]')
    await desktopGroup.trigger('pointerenter', { pointerType: 'mouse' })

    const toggle = desktopGroup.find('[data-navigation-toggle]')
    const bridge = desktopGroup.find('[data-menu-bridge]')
    expect(toggle.attributes('aria-expanded')).toBe('true')
    expect(bridge.exists()).toBe(true)

    await desktopGroup.trigger('pointerleave', {
      pointerType: 'mouse',
      relatedTarget: bridge.element,
    })

    expect(toggle.attributes('aria-expanded')).toBe('true')
    expect(bridge.find('a[href="/docker/velocity"]').exists()).toBe(true)
    await bridge.find('a[href="/docker/velocity"]').trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.path).toBe('/docker/velocity')
  })

  it('keeps the split dropdown unframed and aligns both drawer group arrows', async () => {
    const desktopGroup = wrapper.find('.navbar-center [data-navigation-entry]')
    const desktopFrame = desktopGroup.find('[data-split-navigation]')
    expect(desktopFrame.exists()).toBe(true)
    expect(desktopFrame.classes()).not.toContain('border')
    expect(desktopFrame.classes()).not.toContain('bg-base-100')

    const desktopLink = desktopFrame.find('a[href="/docker"]')
    const desktopToggle = desktopFrame.find('button[data-navigation-toggle]')
    expect(desktopLink.element.parentElement).toBe(desktopFrame.element)
    expect(desktopToggle.element.parentElement).toBe(desktopFrame.element)
    expect(desktopToggle.classes()).not.toContain('border-l')
    expect(desktopToggle.find('svg').classes()).not.toContain('rotate-180')

    await desktopGroup.trigger('pointerenter', { pointerType: 'mouse' })
    expect(desktopToggle.find('svg').classes()).toContain('rotate-180')
    const dropdownPanel = desktopGroup.find('[data-menu-bridge] > div')
    const dropdownList = dropdownPanel.find('ul')
    expect(dropdownPanel.classes()).toContain('w-max')
    expect(dropdownPanel.classes()).toContain('max-w-full')
    expect(dropdownList.classes()).toContain('w-full')
    expect(dropdownList.classes()).toContain('min-w-0')
    expect(dropdownList.classes()).not.toContain('min-w-52')

    await desktopToggle.trigger('click')
    expect(desktopToggle.find('svg').classes()).not.toContain('rotate-180')

    const drawer = wrapper.find('.drawer-side aside')
    const mobileGroups = drawer.findAll('[data-navigation-toggle]')
    expect(mobileGroups).toHaveLength(2)
    const splitMobileToggle = mobileGroups[0]
    const menuMobileToggle = mobileGroups[1]
    const mobileFrame = drawer.find('[data-split-navigation]')
    expect(mobileFrame.classes()).toContain('w-full')
    expect(mobileFrame.find('a[href="/docker"]').classes()).toContain('flex-1')
    expect(splitMobileToggle?.classes()).toContain('min-w-12')
    expect(splitMobileToggle?.attributes('data-submenu-arrow')).toBe('right')
    expect(menuMobileToggle?.classes()).toContain('w-full')
    expect(menuMobileToggle?.classes()).toContain('justify-between')
    expect(menuMobileToggle?.attributes('data-submenu-arrow')).toBe('right')

    const mobileRowTargets = [
      drawer.find('[data-navigation-id="root.0"] a'),
      drawer.find('[data-navigation-id="root.1"] a'),
      splitMobileToggle,
      menuMobileToggle,
      drawer.find('[data-navigation-id="root.3"] a'),
    ]
    for (const target of mobileRowTargets) {
      expect(target?.classes()).toContain('min-h-12')
    }
  })

  it('keeps dividers structural and renders the unlabeled divider as a solid rule', async () => {
    const dividerItems = wrapper.findAll('[role="separator"]')
    expect(dividerItems).toHaveLength(0)

    await wrapper.find('.navbar-start > button').trigger('click')
    const drawer = wrapper.find('.drawer-side aside')
    const group = drawer.find('[data-navigation-entry]')
    await group.find('[data-navigation-toggle]').trigger('click')
    const labeledDivider = drawer.find('[data-navigation-divider="labeled"]')
    expect(labeledDivider.exists()).toBe(true)
    expect(labeledDivider.attributes('aria-label')).toBe('Proxies')
    const divider = labeledDivider
    expect(divider?.attributes('tabindex')).toBeUndefined()
    expect(divider?.find('a, button').exists()).toBe(false)
    expect(divider?.find('[data-divider-rule]').classes()).toContain('select-none')

    await drawer.find('[data-navigation-back]').trigger('click')
    await drawer
      .find(
        '[data-navigation-entry] [data-navigation-toggle][aria-label="Open Docker (menu only) menu"]',
      )
      .trigger('click')
    const plainDivider = drawer.find('[data-navigation-divider="plain"]')
    expect(plainDivider.exists()).toBe(true)
    expect(plainDivider.attributes('tabindex')).toBeUndefined()
    expect(plainDivider.find('a, button').exists()).toBe(false)
    expect(plainDivider.find('[data-divider-rule]').classes()).toContain('gap-0')
  })

  it('closes the drawer and expanded groups with Escape and closes menus outside', async () => {
    const toggle = wrapper.find('.navbar-start button')
    const drawer = wrapper.find('.drawer-side aside')
    const drawerInput = wrapper.find<HTMLInputElement>('input.drawer-toggle')

    await toggle.trigger('click')
    await flushPromises()
    const groupToggle = drawer.find('button[aria-label="Open Docker menu"]')
    await groupToggle.trigger('click')
    expect(drawer.attributes('data-navigation-view-depth')).toBe('1')

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await flushPromises()
    expect(drawerInput.element.checked).toBe(false)

    await toggle.trigger('click')
    await flushPromises()
    const desktopGroup = wrapper.find('.navbar-center [data-navigation-entry]')
    await desktopGroup.find('[data-navigation-toggle]').trigger('click')
    expect(desktopGroup.find('[data-menu-bridge]').exists()).toBe(true)
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    await flushPromises()
    expect(desktopGroup.find('[data-menu-bridge]').exists()).toBe(false)
  })
})

const invalidEmptyIcon: NavigationItem = {
  label: 'Invalid',
  href: 'https://example.test',
  // @ts-expect-error At least one icon provider is required.
  icon: {},
}
const invalidMultipleIcons: NavigationItem = {
  label: 'Invalid',
  href: 'https://example.test',
  icon: {
    heroicon: CpuChipIcon,
    // @ts-expect-error Icon providers are mutually exclusive.
    simpleIcon: { title: 'Example', path: 'M12 12' },
  },
}

void invalidEmptyIcon
void invalidMultipleIcons
