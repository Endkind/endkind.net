import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { loadLicenseDetails, loadLicenses } from '@/services/licenses'

describe('licenses', () => {
  it('loads every manifest and sorts entries alphabetically by manifest name', async () => {
    const licenses = await loadLicenses()

    expect(licenses.length).toBeGreaterThan(0)
    expect(licenses.map(({ name }) => name)).toEqual(
      [...licenses].map(({ name }) => name).sort((left, right) => left.localeCompare(right)),
    )
    expect(licenses.every(({ slug }) => slug.length > 0)).toBe(true)
  })

  it('associates every manifest with the unchanged license text in its exact slug directory', async () => {
    const licenses = await loadLicenses()
    const details = await Promise.all(licenses.map(({ slug }) => loadLicenseDetails(slug)))

    for (const [index, license] of licenses.entries()) {
      expect(details[index]?.licenseText).toBe(
        readFileSync(resolve('licenses', license.slug, 'license.txt'), 'utf8'),
      )
    }
  })

  it('loads detail pages using the exact slug without normalizing it', async () => {
    expect((await loadLicenseDetails('tailwindcss_vite'))?.slug).toBe('tailwindcss_vite')
    expect(await loadLicenseDetails('tailwindcss-vite')).toBeUndefined()
  })

  it('includes the markdown-it dependency with its package metadata', async () => {
    expect(await loadLicenseDetails('markdown_it')).toMatchObject({
      slug: 'markdown_it',
      name: 'markdown-it',
      repository: 'https://github.com/markdown-it/markdown-it',
      license: 'MIT',
    })
  })

  it('loads only the requested detail content without changing its raw text', async () => {
    const details = await loadLicenseDetails('simple_icons')

    expect(details?.licenseText).toBe(
      readFileSync(resolve('licenses/simple_icons/license.txt'), 'utf8'),
    )
    expect(details?.additionalDocuments.map(({ filename }) => filename)).toEqual(['Disclaimer'])
    expect(details?.additionalDocuments[0]?.content).toBe(
      readFileSync(resolve('licenses/simple_icons/additional/Disclaimer.md'), 'utf8'),
    )
  })

  it('loads additional documents from the selected license directory', async () => {
    const details = await loadLicenseDetails('papermc')

    expect(details?.additionalDocuments.map(({ filename }) => filename)).toEqual(['Asset Terms'])
    expect(details?.additionalDocuments[0]?.content).toBe(
      readFileSync(resolve('licenses/papermc/additional/Asset Terms.md'), 'utf8'),
    )
  })

  it('uses the JetBrains brand image for JetBrains Mono', async () => {
    const details = await loadLicenseDetails('jetbrains_mono')

    expect(details?.icon).toEqual({
      externalImage: {
        src: 'https://github.com/JetBrains.png',
        alt: 'JetBrains',
      },
    })
  })
})
