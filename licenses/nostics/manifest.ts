import type { LicenseManifest } from '@/types/license'

export default {
  name: 'nostics',
  description: 'Structured diagnostic code library.',
  website: 'https://github.com/vercel-labs/nostics',
  repository: 'https://github.com/vercel-labs/nostics',
  license: 'MIT',
  icon: {
    externalImage: {
      src: 'https://raw.githubusercontent.com/vercel-labs/nostics/refs/heads/main/docs/public/nostics.svg',
      alt: 'nostics',
    },
  },
} satisfies LicenseManifest
