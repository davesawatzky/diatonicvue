import type { DesignerTheme, DesignerThemeSummary } from './useAppState'
import { inject } from 'vue'

export interface DesignerService {
  refreshACTokens: () => void
  saveTheme: (theme: DesignerTheme) => Promise<void>
  downloadTheme: (theme: { t_key?: string | null, t_name?: string | null }) => Promise<void>
  activateTheme: (data: DesignerThemeSummary) => void
  applyTheme: (theme: DesignerTheme) => void
  applyFont: (fontFamily: string) => void
  resolveColor: (token?: string) => string | undefined
  resolveColorPlain: (color?: string) => string | undefined
}

export function useDesignerService(): DesignerService {
  return inject<DesignerService>('designerService')!
}
