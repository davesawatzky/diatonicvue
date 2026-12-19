import type { MetaType } from '@diatonicvue/metadata'
import type { DiatonicVueConfiguration } from 'diatonicvue/config'

export type ConstructList = Record<string, MetaType[]>

export interface ConstructsType {
  prefix?: string | undefined
  name?: (item: MetaType) => string | undefined
  include?: '*' | Array<string | { name: string, use?: { as: string } }> | ((list: ConstructList) => Array<string | { name: string, use?: { as: string } }> | undefined) | undefined
  exclude?: '*' | Array<string | { name: string, use?: { as: string } }> | ((list: ConstructList) => Array<string | { name: string, use?: { as: string } }> | undefined) | undefined
}

export interface ModuleOptions {
  useDiatonicVue?: boolean
  autoImport?: boolean
  resolvePath?: (options: ResolvePathOptions) => string
  /* cssLayerOrder?: string; */
  importPT?: ImportOptions
  importTheme?: ImportOptions
  loadStyles?: boolean
  options?: DiatonicVueOptions
  components?: ConstructsType
  directives?: ConstructsType
  composables?: Omit<ConstructsType, 'prefix'>
}

export interface DiatonicVueOptions extends DiatonicVueConfiguration {}

export interface ImportOptions {
  as?: string
  from: string
}

export interface ResolvePathOptions {
  name?: string
  as?: string
  from: string
  type?: 'config' | 'component' | 'directive' | 'composable' | 'service' | 'style' | undefined
}

declare module '@nuxt/schema' {
  interface NuxtConfig {
    diatonicvue?: ModuleOptions
  }
  interface NuxtOptions {
    diatonicvue?: ModuleOptions
  }
}
