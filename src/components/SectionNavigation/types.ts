import type { NavigationIcon } from '@/types/navigation'

export interface SectionNavigationEntry {
  id: string
  titleKey: string
  icon?: NavigationIcon
  children?: readonly SectionNavigationEntry[]
}

export interface SectionNavigationGroup {
  titleKey: string
  entries: readonly SectionNavigationEntry[]
}

export function normalizeSectionId(id: string): string {
  return id.startsWith('#') ? id.slice(1) : id
}
