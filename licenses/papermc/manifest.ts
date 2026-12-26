import type { LicenseManifest } from '@/types/license'

export default {
  name: 'PaperMC',
  description:
    'PaperMC-related SVG assets used by this project. The MIT license covers the website repository; separate brand and asset terms may apply (see the additional notes).',
  website: 'https://papermc.io/',
  repository: 'https://github.com/PaperMC/website',
  license: 'MIT',
  icon: {
    localImage: {
      src: '/img/licenses/papermc.svg',
      alt: 'PaperMC',
    },
  },
} satisfies LicenseManifest
