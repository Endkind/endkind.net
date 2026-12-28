import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { CpuChipIcon } from '@heroicons/vue/24/outline'
import { siGithub } from 'simple-icons'
import SocialIcon from '@components/Footer/SocialIcon.vue'

describe('footer social icon', () => {
  it('renders Heroicons as decorative icons', () => {
    const wrapper = mount(SocialIcon, { props: { icon: { heroicon: CpuChipIcon } } })

    expect(wrapper.get('svg').attributes('aria-hidden')).toBe('true')
  })

  it('renders Simple Icons as decorative icons', () => {
    const wrapper = mount(SocialIcon, { props: { icon: { simpleIcon: siGithub } } })

    expect(wrapper.get('svg').attributes('aria-hidden')).toBe('true')
  })

  it.each([
    {
      type: 'local',
      icon: { localImage: { src: '/icon.svg', alt: 'Local icon' } },
      src: '/icon.svg',
      alt: 'Local icon',
    },
    {
      type: 'external',
      icon: { externalImage: { src: 'https://example.test/icon.svg', alt: 'External icon' } },
      src: 'https://example.test/icon.svg',
      alt: 'External icon',
    },
  ] as const)('renders $type image icons as decorative icons', ({ icon, src, alt }) => {
    const wrapper = mount(SocialIcon, { props: { icon } })

    expect(wrapper.get('img').attributes()).toMatchObject({
      src,
      alt,
      'aria-hidden': 'true',
    })
  })
})
