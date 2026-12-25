import { createI18n } from 'vue-i18n'
import {
  availableLanguages,
  fallbackLanguage,
  getLanguageBySlug,
  getLocaleFromSlug,
  type AvailableLanguage,
} from '@config/language'

type MessageObject = Record<string, unknown>
type TranslationFile = { path: string; messages: MessageObject }

const fallback = getLanguageBySlug(fallbackLanguage)!
const fallbackLocale = getLocaleFromSlug(fallback.slug)

export const i18n = createI18n({
  legacy: false,
  locale: fallbackLocale,
  fallbackLocale,
  messages: {},
})

const translationLoaders = import.meta.glob<MessageObject>('@lang/**/*.json', {
  import: 'default',
})
const loadedMessages = new Map<string, Promise<MessageObject>>()

function getRelativeTranslationPath(path: string, language: AvailableLanguage): string | undefined {
  const segments = path.replace(/\\/gu, '/').split('/')
  const languageIndex = segments.lastIndexOf(language.slug)
  if (languageIndex < 0) {
    return undefined
  }

  const relativePath = segments.slice(languageIndex + 1).join('/')
  return relativePath.endsWith('.json') ? relativePath : undefined
}

function isObject(value: unknown): value is MessageObject {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function collectLeaves(value: unknown, path: string, source: string, leaves: Map<string, string>) {
  if (isObject(value) && Object.keys(value).length > 0) {
    for (const [key, nestedValue] of Object.entries(value)) {
      collectLeaves(nestedValue, `${path}.${key}`, source, leaves)
    }
    return
  }

  leaves.set(path, source)
}

function mergeAtPath(target: MessageObject, keys: string[], value: unknown) {
  const [key, ...remainingKeys] = keys
  if (!key) {
    return
  }

  if (remainingKeys.length === 0) {
    target[key] = value
    return
  }

  if (!isObject(target[key])) {
    target[key] = {}
  }
  mergeAtPath(target[key] as MessageObject, remainingKeys, value)
}

export function buildLocaleMessages(
  files: readonly TranslationFile[],
  language: AvailableLanguage,
) {
  const messages: MessageObject = {}
  const leafSources = new Map<string, string>()
  const sortedFiles = [...files].sort((left, right) => left.path.localeCompare(right.path))

  for (const file of sortedFiles) {
    const relativePath = getRelativeTranslationPath(file.path, language)
    if (!relativePath) {
      continue
    }

    const namespace = relativePath
      .replace(/\.json$/u, '')
      .split('/')
      .join('.')
    const fileLeaves = new Map<string, string>()
    collectLeaves(file.messages, namespace, file.path, fileLeaves)

    for (const [key, source] of fileLeaves) {
      const conflictingEntry = [...leafSources.entries()].find(
        ([existingKey]) =>
          existingKey === key ||
          existingKey.startsWith(`${key}.`) ||
          key.startsWith(`${existingKey}.`),
      )
      if (conflictingEntry) {
        throw new Error(
          `Translation key conflict at "${key}" between "${conflictingEntry[1]}" and "${source}"`,
        )
      }
      leafSources.set(key, source)
    }

    mergeAtPath(messages, namespace.split('.'), file.messages)
  }

  return messages
}

export function loadLanguageMessages(language: AvailableLanguage): Promise<MessageObject> {
  const cachedMessages = loadedMessages.get(language.slug)
  if (cachedMessages) {
    return cachedMessages
  }

  const pendingMessages = Promise.all(
    Object.entries(translationLoaders)
      .filter(([path]) => getRelativeTranslationPath(path, language) !== undefined)
      .map(async ([path, load]) => ({ path, messages: await load() })),
  ).then((files) => {
    const messages = buildLocaleMessages(files, language)
    i18n.global.setLocaleMessage(getLocaleFromSlug(language.slug), messages as never)
    return messages
  })

  loadedMessages.set(language.slug, pendingMessages)
  void pendingMessages.catch(() => {
    if (loadedMessages.get(language.slug) === pendingMessages) {
      loadedMessages.delete(language.slug)
    }
  })
  return pendingMessages
}

export async function loadLanguagePair(language: AvailableLanguage) {
  const fallbackLanguageConfig = getLanguageBySlug(fallbackLanguage)!
  await Promise.all(
    [...new Set([language, fallbackLanguageConfig])].map((item) => loadLanguageMessages(item)),
  )
}

export function setActiveLanguage(language: AvailableLanguage) {
  const locale = getLocaleFromSlug(language.slug)
  i18n.global.locale.value = locale
  document.documentElement.lang = locale
}

export { availableLanguages }
