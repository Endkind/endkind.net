import { siGithub } from 'simple-icons'
import type { RouteLocationRaw } from 'vue-router'
import type { IconProviders, IconVariant } from '@/types/icon'

type FooterLink =
  | { labelKey: string; to: RouteLocationRaw }
  | { labelKey: string; href: string; target?: '_blank' | '_self' }

type FooterSocialLink = {
  labelKey: string
  href: string
  target?: '_blank' | '_self'
  icon: IconVariant<keyof IconProviders>
}

type FooterSection = {
  titleKey: string
  links: readonly FooterLink[]
}

const githubLink = {
  labelKey: 'footer.links.github',
  href: 'https://github.com/Endkind',
  target: '_blank',
} as const

export const footerSections: readonly FooterSection[] = [
  {
    titleKey: 'footer.sections.explore',
    links: [
      { labelKey: 'footer.links.home', to: { name: 'index' } },
      { labelKey: 'footer.links.docker', to: { name: 'Docker' } },
    ],
  },
  {
    titleKey: 'footer.sections.legal',
    links: [
      { labelKey: 'footer.links.licenses', to: { name: 'Licenses' } },
      { labelKey: 'footer.links.imprint', to: { name: 'Imprint' } },
      { labelKey: 'footer.links.privacy', to: { name: 'Privacy' } },
    ],
  },
]

export const footerSocialLinks = [
  { ...githubLink, icon: { simpleIcon: siGithub } },
] as const satisfies readonly FooterSocialLink[]
