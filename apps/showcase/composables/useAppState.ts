import { getCurrentInstance } from 'vue'

export interface ThemePreset {
  components: Record<string, any>
  semantic: Record<string, any>
  primitive: Record<string, any>
  extend: Record<string, any>
  [key: string]: object | string | number | undefined
  [key: symbol]: object | string | number | undefined
}

interface DesignerThemeConfig {
  font_size: string
  font_family: string
}

export interface DesignerTheme {
  key: string | null
  name: string | null
  preset: ThemePreset | null
  config: DesignerThemeConfig | null
  origin?: string
}

export interface DesignerAcToken {
  token: string
  label: string
  variable: string
  value: string
  isColor: boolean
}

export interface DesignerThemeSummary {
  t_key: string
  t_name: string
  t_origin: string
  [key: string]: any
}

interface Announcement {
  id: number
  content: string
  linkText: string
  to: string
  backgroundStyle?: string
  textStyle?: string
  linkHref?: string
  target?: string
}

interface DesignerState {
  verified: boolean
  ticket?: string | null
  csrfToken?: string | null
  themeLimit: number | null
  active: boolean
  activeView: 'dashboard' | 'create_theme' | 'editor'
  activeTab: string
  theme: DesignerTheme
  acTokens: DesignerAcToken[]
  themes: DesignerThemeSummary[]
}

export interface AppState {
  preset: string
  primary: string
  surface: string | null
  darkTheme: boolean
  codeSandbox: boolean
  sourceType: string
  newsActive: boolean
  announcement: Announcement | null
  storageKey: string
  designer: DesignerState
}

declare module 'vue' {
  interface ComponentCustomProperties {
    $appState: AppState
  }
}

export function useAppState(): AppState {
  return getCurrentInstance()!.appContext.config.globalProperties.$appState
}
