export const dropdownOpenEventName = 'endkind:dropdown-open'

export function announceDropdownOpen(source: string) {
  window.dispatchEvent(new CustomEvent(dropdownOpenEventName, { detail: source }))
}
