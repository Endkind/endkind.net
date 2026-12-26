import type {
  AdditionalLicenseDocument,
  License,
  LicenseDetails,
  LicenseManifest,
} from '@/types/license'

type LicenseManifestModule = { default: LicenseManifest }

const manifestLoaders = import.meta.glob<LicenseManifestModule>('/licenses/*/manifest.ts')
const licenseTextLoaders = import.meta.glob<string>('/licenses/*/license.txt', {
  query: '?raw',
  import: 'default',
})
const additionalDocumentLoaders = import.meta.glob<string>('/licenses/*/additional/*.md', {
  query: '?raw',
  import: 'default',
})

const licenseEntries = Object.entries(manifestLoaders).flatMap(([path, load]) => {
  const slug = path.match(/^\/licenses\/([^/]+)\/manifest\.ts$/u)?.[1]
  return slug ? [{ slug, load, licenseTextPath: `/licenses/${slug}/license.txt` }] : []
})
const manifestCache = new Map<string, Promise<License>>()

function loadManifest(entry: (typeof licenseEntries)[number]): Promise<License> {
  const cachedManifest = manifestCache.get(entry.slug)
  if (cachedManifest) {
    return cachedManifest
  }

  const pendingManifest = entry.load().then(({ default: manifest }) => ({
    ...manifest,
    slug: entry.slug,
  }))
  manifestCache.set(entry.slug, pendingManifest)
  void pendingManifest.catch(() => {
    if (manifestCache.get(entry.slug) === pendingManifest) {
      manifestCache.delete(entry.slug)
    }
  })
  return pendingManifest
}

export function sortLicenses(licenses: readonly License[]): License[] {
  return [...licenses].sort((left, right) => left.name.localeCompare(right.name))
}

export async function loadLicenses(): Promise<License[]> {
  return sortLicenses(await Promise.all(licenseEntries.map(loadManifest)))
}

export async function loadLicenseDetails(slug: string): Promise<LicenseDetails | undefined> {
  const entry = licenseEntries.find((candidate) => candidate.slug === slug)
  if (!entry) {
    return undefined
  }

  const loadLicenseText = licenseTextLoaders[entry.licenseTextPath]
  if (!loadLicenseText) {
    throw new Error(`Missing license.txt for license "${slug}"`)
  }

  const additionalPrefix = `/licenses/${slug}/additional/`
  const documentLoaders = Object.entries(additionalDocumentLoaders)
    .filter(([path]) => path.startsWith(additionalPrefix))
    .sort(([left], [right]) => left.localeCompare(right))

  const [license, licenseText, additionalDocuments] = await Promise.all([
    loadManifest(entry),
    loadLicenseText(),
    Promise.all(
      documentLoaders.map(async ([path, load]): Promise<AdditionalLicenseDocument> => ({
        filename: path.slice(additionalPrefix.length).replace(/\.md$/u, ''),
        content: await load(),
      })),
    ),
  ])

  return { ...license, licenseText, additionalDocuments }
}
