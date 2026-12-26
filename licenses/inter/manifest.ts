import { LanguageIcon } from '@heroicons/vue/24/outline'
import type { LicenseManifest } from '@/types/license'

export default {
  name: 'Inter',
  description: "Typeface used for the site's global sans-serif typography.",
  website: 'https://rsms.me/inter/',
  repository: 'https://github.com/rsms/inter',
  license: 'OFL-1.1',
  icon: { heroicon: LanguageIcon },
} satisfies LicenseManifest
