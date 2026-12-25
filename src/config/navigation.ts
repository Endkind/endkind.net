import {
  BoltIcon,
  CpuChipIcon,
  CubeIcon,
  DocumentTextIcon,
  GlobeAltIcon,
  HomeIcon,
} from '@heroicons/vue/24/outline'
import { siGithub } from 'simple-icons'
import type { NavigationDivider, NavigationItem } from '@/types/navigation'

const dockerPageLinks = [
  {
    label: 'PaperMC',
    to: { name: 'Docker - PaperMC' },
    icon: { heroicon: DocumentTextIcon },
  },
  {
    label: 'Folia',
    to: { name: 'Docker - Folia' },
    icon: { heroicon: CpuChipIcon },
  },
  {
    label: 'Waterfall',
    to: { name: 'Docker - Waterfall' },
    icon: { heroicon: GlobeAltIcon },
  },
  {
    label: 'Velocity',
    to: { name: 'Docker - Velocity' },
    icon: { heroicon: BoltIcon },
  },
] as const satisfies readonly NavigationItem[]

const proxiesDivider = {
  type: 'divider',
  label: 'Proxys',
  labelKey: 'navbar.proxies',
  icon: { heroicon: GlobeAltIcon },
} as const satisfies NavigationDivider

const simpleDivider = { type: 'divider' } as const satisfies NavigationDivider

export const defaultNavigation = [
  {
    label: 'Startseite',
    labelKey: 'navbar.home',
    to: { name: 'index' },
    icon: { heroicon: HomeIcon },
  },
  {
    label: 'Docker',
    to: { name: 'Docker' },
    icon: { heroicon: CubeIcon },
    children: [...dockerPageLinks.slice(0, 2), proxiesDivider, ...dockerPageLinks.slice(2)],
  },
  {
    label: 'Docker (nur Menü)',
    labelKey: 'navbar.dockerMenuOnly',
    icon: { heroicon: CubeIcon },
    children: [...dockerPageLinks.slice(0, 2), simpleDivider, ...dockerPageLinks.slice(2)],
  },
  {
    label: 'GitHub',
    href: 'https://github.com/Endkind',
    target: '_blank',
    icon: { simpleIcon: siGithub },
  },
] as const satisfies readonly NavigationItem[]
