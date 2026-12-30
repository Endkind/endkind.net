import { describe, expect, it, vi } from 'vitest'
import route from '../router/imprint.router'

vi.mock('@config/imprint', () => ({
  imprintConfig: { domains: [] },
}))

describe('imprint route without additional domains', () => {
  it('omits the scope section from searchable route metadata', () => {
    expect(route.meta?.sections?.map((section) => section.id)).not.toContain('scope')
  })
})
