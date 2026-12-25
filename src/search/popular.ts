import { searchConfig } from '@config/search'

export async function fetchPopularPageNames(
  fetcher: typeof fetch = globalThis.fetch,
  url = searchConfig.popularPagesUrl,
  timeoutMs: number = searchConfig.popularPagesTimeoutMs,
): Promise<string[]> {
  if (typeof fetcher !== 'function') {
    return []
  }

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const response = await fetcher(url, { method: 'GET', signal: controller.signal })
    if (!response.ok) {
      return []
    }

    const body: unknown = await response.json()
    if (!Array.isArray(body) || !body.every((name) => typeof name === 'string')) {
      return []
    }

    return body.map((name: string) => name.trim()).filter(Boolean)
  } catch {
    return []
  } finally {
    clearTimeout(timeout)
  }
}
