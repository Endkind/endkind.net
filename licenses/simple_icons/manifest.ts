import { siSimpleicons } from 'simple-icons'
import type { LicenseManifest } from '@/types/license'

export default {
  name: 'Simple Icons',
  description:
    'SVG icons for popular brands; individual icon licenses may differ from the package license.',
  website: 'https://simpleicons.org/',
  repository: 'https://github.com/simple-icons/simple-icons',
  license: 'CC0-1.0',
  icon: { simpleIcon: siSimpleicons },
} satisfies LicenseManifest
