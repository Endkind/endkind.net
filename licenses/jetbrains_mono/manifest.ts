import type { LicenseManifest } from '@/types/license'

export default {
  name: 'JetBrains Mono',
  description: 'A typeface for developers.',
  website: 'https://www.jetbrains.com/lp/mono/',
  repository: 'https://github.com/JetBrains/JetBrainsMono',
  license: 'OFL-1.1',
  icon: {
    localImage: {
      src: '/img/licenses/jetbrains.png',
      alt: 'JetBrains',
    },
  },
} satisfies LicenseManifest
