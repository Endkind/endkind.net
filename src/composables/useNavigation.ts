import { computed, onScopeDispose } from 'vue'
import { onBeforeRouteLeave, useRoute } from 'vue-router'
import { defaultNavigation } from '@config/navigation'
import { useNavigationStore } from '@/stores/navigation'
import type { NavigationItem } from '@/types/navigation'
import type {} from '@/types/vue-router'

export function useNavigation() {
  const route = useRoute()
  const navigationStore = useNavigationStore()
  const owner = Symbol('navigation-override')

  const navigation = computed<readonly NavigationItem[]>(() => {
    const overrideItems: readonly NavigationItem[] | null = navigationStore.getOverrideItems()
    const routeItems: readonly NavigationItem[] | undefined = route.meta.navigation
    return overrideItems ?? routeItems ?? defaultNavigation
  })

  function setNavigation(items: readonly NavigationItem[]) {
    navigationStore.setOverride(owner, items)
  }

  function clearNavigation() {
    navigationStore.clearOverride(owner)
  }

  onBeforeRouteLeave(clearNavigation)
  onScopeDispose(clearNavigation)

  return { navigation, setNavigation, clearNavigation }
}
