export const availableLanguages = [
  { slug: 'de-de', nativeName: 'Deutsch' },
  { slug: 'en-us', nativeName: 'English' },
] as const

export type AvailableLanguage = (typeof availableLanguages)[number]
export type LanguageSlug = AvailableLanguage['slug']

export const domainLanguages: Partial<Record<string, LanguageSlug>> = {
  'endkind.de': 'de-de',
  'www.endkind.de': 'de-de',
  'endkind.com': 'en-us',
  'www.endkind.com': 'en-us',
}

export const fallbackLanguage: LanguageSlug = 'en-us'

export function getLocaleFromSlug(slug: string): string {
  const locale = Intl.getCanonicalLocales(slug)[0]
  if (!locale) {
    throw new RangeError(`Invalid language slug: ${slug}`)
  }

  return locale
}

export function getLanguageBySlug(slug: string | undefined): AvailableLanguage | undefined {
  if (!slug) {
    return undefined
  }

  return availableLanguages.find((language) => language.slug === slug.toLowerCase())
}

export function getLanguageByLocale(locale: string): AvailableLanguage | undefined {
  const normalizedLocale = locale.trim().replace(/_/gu, '-').toLowerCase()
  return availableLanguages.find(
    (language) => getLocaleFromSlug(language.slug).toLowerCase() === normalizedLocale,
  )
}

export function getLanguageFromBrowser(
  preferredLanguages: readonly string[],
): AvailableLanguage | undefined {
  for (const preferredLanguage of preferredLanguages) {
    const normalizedLocale = preferredLanguage.trim().replace(/_/gu, '-').toLowerCase()
    const exactMatch = getLanguageByLocale(normalizedLocale)
    if (exactMatch) {
      return exactMatch
    }

    const languageCode = normalizedLocale.split('-')[0]
    const languageMatch = availableLanguages.find(
      (language) => getLocaleFromSlug(language.slug).split('-')[0]?.toLowerCase() === languageCode,
    )
    if (languageMatch) {
      return languageMatch
    }
  }

  return undefined
}

export function getPreferredLanguage(
  hostname: string,
  preferredLanguages: readonly string[],
  hostLanguageMap: Partial<Record<string, LanguageSlug>> = domainLanguages,
): AvailableLanguage {
  const normalizedHostname = hostname.toLowerCase().replace(/:\d+$/u, '')
  const domainLanguage = getLanguageBySlug(hostLanguageMap[normalizedHostname])
  return (
    domainLanguage ??
    getLanguageFromBrowser(preferredLanguages) ??
    getLanguageBySlug(fallbackLanguage)!
  )
}
