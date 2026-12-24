import type { InjectionKey, Ref } from 'vue'

export interface MenuDropdownScope {
  activeId: Ref<string | null>
  open: (id: string) => void
  close: (id: string) => void
}

export const menuDropdownScopeKey: InjectionKey<MenuDropdownScope> = Symbol('menu-dropdown-scope')
