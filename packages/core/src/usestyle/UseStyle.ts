import type { Ref } from 'vue'

export interface StyleOptions {
  document?: HTMLElement
  immediate?: boolean
  manual?: boolean
  name?: string
  id?: string
  media?: string
  nonce?: string
  props?: Record<string, any>
}

export interface Style {
  id: string
  name: string
  css: Ref<string>
  unload: () => void
  load: (css?: string, props?: Record<string, any>) => void
  isLoaded: boolean
}

export declare function useStyle(css: string, options?: StyleOptions): Style
