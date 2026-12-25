import type { Router } from 'vue-router'
import { stripLanguagePrefixes } from '@/router/language'
import type { RouteSearchIcon, RouteSearchSection, SearchSettings } from '@/types/search'
import type { VisitCounts } from './visits'

export interface SearchablePage {
  name: string
  path: string
  title?: string
  tags: readonly string[]
  sections: readonly RouteSearchSection[]
  icon?: RouteSearchIcon
  favicon?: string
  trackVisits: boolean
}

export interface SearchResult {
  id: string
  page: SearchablePage
  displayName: string
  score: number
  section?: RouteSearchSection
  sectionTitle?: string
}

export interface SuggestionGroup {
  id: 'personal' | 'popular'
  pages: SearchablePage[]
}

export interface SearchResultGroup {
  id: 'personal' | 'popular' | 'results'
  results: SearchResult[]
}

function isCatchAllRoute(path: string) {
  return /\(\.\*\)|\(\.\+\)|:pathMatch/u.test(path)
}

export function getSearchablePages(
  router: Pick<Router, 'getRoutes' | 'resolve'>,
  translate: (key: string) => string,
): SearchablePage[] {
  const pages: SearchablePage[] = []
  const seenNames = new Set<string>()

  for (const route of router.getRoutes()) {
    if (
      typeof route.name !== 'string' ||
      route.name.trim().length === 0 ||
      route.aliasOf ||
      route.redirect ||
      !route.components?.default ||
      isCatchAllRoute(route.path) ||
      route.meta.searchable === false ||
      seenNames.has(route.name)
    ) {
      continue
    }

    let resolved: ReturnType<Router['resolve']>
    try {
      resolved = router.resolve({ name: route.name })
    } catch {
      continue
    }

    const leaf = resolved.matched[resolved.matched.length - 1]
    if (
      !leaf?.components?.default ||
      resolved.matched.some((matchedRoute) => matchedRoute.meta.searchable === false)
    ) {
      continue
    }

    seenNames.add(route.name)
    const titleKey = route.meta.titleKey?.trim()
    const translatedTitle = titleKey ? translate(titleKey).trim() : ''
    const title = translatedTitle && translatedTitle !== titleKey ? translatedTitle : undefined
    pages.push({
      name: route.name,
      path: stripLanguagePrefixes(resolved.path),
      ...(title ? { title } : {}),
      tags: (route.meta.tags ?? []).filter((tag): tag is string => typeof tag === 'string'),
      sections: (route.meta.sections ?? []).filter(
        (section): section is RouteSearchSection =>
          typeof section?.id === 'string' &&
          section.id.trim().length > 0 &&
          typeof section.titleKey === 'string' &&
          section.titleKey.trim().length > 0,
      ),
      ...(route.meta.icon ? { icon: route.meta.icon } : {}),
      ...(typeof route.meta.favicon === 'string' ? { favicon: route.meta.favicon } : {}),
      trackVisits: route.meta.trackVisits !== false,
    })
  }

  return pages
}

export function getDisplayName(page: SearchablePage, settings: SearchSettings) {
  return settings.display.preferTitle && page.title ? page.title : page.name
}

function normalize(value: string, locale: string) {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLocaleLowerCase(locale)
    .trim()
    .replace(/\s+/gu, ' ')
}

function termsMatch(fields: readonly string[], terms: readonly string[], locale: string) {
  const normalizedFields = fields.map((field) => normalize(field, locale))
  return terms.every((term) => normalizedFields.some((field) => field.includes(term)))
}

function getPageFields(page: SearchablePage, settings: SearchSettings) {
  const textFields: string[] = []
  const tagFields = settings.searchIn.tags ? [...page.tags] : []
  if (settings.searchIn.title && page.title) {
    textFields.push(page.title)
  }
  if (settings.searchIn.name) {
    textFields.push(page.name)
  }
  return { textFields, tagFields }
}

function getScore(
  fields: readonly string[],
  tags: readonly string[],
  query: string,
  terms: readonly string[],
  locale: string,
) {
  const normalizedQuery = normalize(query, locale)
  const normalizedFields = fields.map((field) => normalize(field, locale))
  if (normalizedFields.some((field) => field === normalizedQuery)) {
    return 0
  }
  if (normalizedFields.some((field) => field.startsWith(normalizedQuery))) {
    return 1
  }
  if (termsMatch(fields, terms, locale)) {
    return 2
  }
  if (termsMatch([...fields, ...tags], terms, locale)) {
    return terms.some((term) => normalizedFields.some((field) => field.includes(term))) ? 2 : 3
  }
  return Number.POSITIVE_INFINITY
}

function compareResults(left: SearchResult, right: SearchResult, locale: string) {
  if (left.score !== right.score) {
    return left.score - right.score
  }

  const leftLabel = left.sectionTitle ?? left.displayName
  const rightLabel = right.sectionTitle ?? right.displayName
  return (
    leftLabel.localeCompare(rightLabel, locale, { sensitivity: 'base' }) ||
    left.page.name.localeCompare(right.page.name, locale, { sensitivity: 'base' }) ||
    (left.section?.id ?? '').localeCompare(right.section?.id ?? '', locale)
  )
}

export function findSearchResults(
  pages: readonly SearchablePage[],
  query: string,
  settings: SearchSettings,
  locale: string,
  translate: (key: string) => string,
): SearchResult[] {
  const normalizedQuery = normalize(query, locale)
  if (!normalizedQuery) {
    return []
  }
  const terms = normalizedQuery.split(' ')
  const results: SearchResult[] = []

  for (const page of pages) {
    const { textFields, tagFields } = getPageFields(page, settings)
    const displayName = getDisplayName(page, settings)
    const pageScore = getScore(textFields, tagFields, normalizedQuery, terms, locale)
    if (Number.isFinite(pageScore)) {
      results.push({ id: `page:${page.name}`, page, displayName, score: pageScore })
    }

    if (!settings.searchIn.sections) {
      continue
    }
    for (const section of page.sections) {
      const sectionTitle = translate(section.titleKey)
      const normalizedSectionTitle = normalize(sectionTitle, locale)
      if (!terms.some((term) => normalizedSectionTitle.includes(term))) {
        continue
      }

      const sectionScore = getScore(
        [...textFields, sectionTitle],
        tagFields,
        normalizedQuery,
        terms,
        locale,
      )
      if (Number.isFinite(sectionScore)) {
        results.push({
          id: `section:${page.name}:${section.id}`,
          page,
          displayName,
          score: sectionScore,
          section,
          sectionTitle,
        })
      }
    }
  }

  return results.sort((left, right) => compareResults(left, right, locale))
}

export function getSuggestionGroups(
  pages: readonly SearchablePage[],
  visitCounts: VisitCounts,
  popularNames: readonly string[],
  settings: SearchSettings,
  locale: string,
  limit: number,
): SuggestionGroup[] {
  if (limit <= 0) {
    return []
  }
  const pagesByName = new Map(pages.map((page) => [page.name, page]))
  const personalPages = Object.entries(visitCounts)
    .map(([name, count]) => ({ page: pagesByName.get(name), count }))
    .filter(
      (entry): entry is { page: SearchablePage; count: number } =>
        Boolean(entry.page?.trackVisits) && Number.isSafeInteger(entry.count) && entry.count > 0,
    )
    .sort(
      (left, right) =>
        right.count - left.count ||
        getDisplayName(left.page, settings).localeCompare(
          getDisplayName(right.page, settings),
          locale,
          {
            sensitivity: 'base',
          },
        ),
    )
    .slice(0, limit)
    .map(({ page }) => page)

  const personalNames = new Set(personalPages.map((page) => page.name))
  const popularPages: SearchablePage[] = []
  const seenPopular = new Set(personalNames)
  for (const name of popularNames) {
    const page = pagesByName.get(name)
    if (!page || seenPopular.has(name)) {
      continue
    }
    seenPopular.add(name)
    popularPages.push(page)
    if (popularPages.length >= limit) {
      break
    }
  }

  const groups: SuggestionGroup[] = [
    { id: 'personal', pages: personalPages },
    { id: 'popular', pages: popularPages },
  ]
  return groups.filter((group) => group.pages.length > 0)
}
