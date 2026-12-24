import { defineStore } from 'pinia'
import { shallowRef } from 'vue'
import type { NavigationItem } from '@/types/navigation'

interface NavigationOverride {
  owner: symbol
  items: readonly NavigationItem[]
}

export const useNavigationStore = defineStore('navigation', () => {
  const override = shallowRef<NavigationOverride | null>(null)

  function setOverride(owner: symbol, items: readonly NavigationItem[]) {
    override.value = { owner, items }
  }

  function getOverrideItems(): readonly NavigationItem[] | null {
    return override.value?.items ?? null
  }

  function clearOverride(owner: symbol) {
    if (override.value?.owner === owner) {
      override.value = null
    }
  }

  return { override, setOverride, getOverrideItems, clearOverride }
})
