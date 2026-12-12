import { getCurrentInstance } from 'vue'

export function useAppState() {
  return getCurrentInstance().appContext.config.globalProperties.$appState
}
