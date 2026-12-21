import type { ComponentInternalInstance, PropType, Ref } from 'vue'
import type { DiatonicVueConfiguration, PassThroughOptions } from '../config'
import type { DesignToken } from '../index'

/**
 * Base prop surface every component extending BaseComponent declares today.
 * `<script setup>` has no props inheritance, so converted components must
 * spread these into their own `defineProps` (plus `defineOptions({ name })` —
 * the SFC compiler only sets `__name`, while PT resolution reads `type.name`).
 *
 * The declared shape mirrors the runtime object in `UseBaseComponent.ts`
 * (prop `type`/`default` per key) — vue-tsc's `defineProps` inference reads
 * those fields off the spread type, so a lossy placeholder (e.g.
 * `Record<string, any>`) silently drops every base prop from the inferred
 * props of all 159 components that spread it. Keep in sync with the source.
 */
export declare const baseComponentProps: {
  pt: { type: ObjectConstructor, default: undefined }
  ptOptions: { type: PropType<PassThroughOptions>, default: undefined }
  unstyled: { type: BooleanConstructor, default: undefined }
  dt: { type: ObjectConstructor, default: undefined }
}

export interface UseBaseComponentOptions {
  /**
   * The component's style module — the `$options.style` equivalent.
   * Falls back to `instance.type.style` for legacy Options components.
   */
  style?: any
  /**
   * Defer the `onCreated` PT hook so a derived composable (e.g.
   * `useBaseEditableHolder`) can register its own immediate watchers first,
   * matching the Options API `extends` order: base watchers → derived
   * watchers → `created()`. The caller must invoke the returned
   * `_fireCreated()` once its watchers are set up. Defaults to `false`.
   */
  deferCreated?: boolean
  /**
   * Reactive state surfaced as `$params.state` / `$data` for PT callbacks
   * (`<script setup>` has no `$data`). Defaults to `{}`, mirroring the empty
   * data object of a component without `data()`.
   */
  state?: any
  /**
   * The component's public-surface object — the same object given to
   * `defineExpose`. Read through the host instance so PT/style callbacks and
   * injected `$pcX`/`$parentInstance` consumers see component members
   * (`hasIcon`, `$invalid`, `getOptionIndex`, ...), and — since the whole
   * facade is assigned to `instance.exposed` — template refs as well. Refs
   * are unwrapped on read.
   */
  exposed?: Record<string, any>
  /**
   * Host name override — legacy `$options.hostName`. The 8 Sub components
   * declare `hostName` directly on themselves; converted ones pass it here.
   */
  hostName?: string
}

export interface UseBaseComponentReturn {
  // identity / state
  instance: ComponentInternalInstance
  $attrSelector: string
  uid: any
  rootEl: Ref<Element | null | undefined>
  // computeds
  isUnstyled: Ref<boolean | undefined>
  $id: Ref<any>
  $inProps: Ref<Record<string, any>>
  $theme: Ref<DiatonicVueConfiguration['theme']>
  $style: Ref<any>
  $styleOptions: Ref<Record<string, any>>
  $diatonicvueConfig: Ref<DiatonicVueConfiguration | undefined>
  $name: Ref<string>
  $params: Ref<any>
  globalPT: Ref<any>
  defaultPT: Ref<any>
  $_attrsPT: Ref<Record<string, any>>
  $_attrsWithoutPT: Ref<Record<string, any>>
  // public PT API
  ptm: (key?: string, params?: Record<string, any>) => any
  ptmi: (key?: string, params?: Record<string, any>) => Record<string, any>
  ptmo: (obj?: Record<string, any>, key?: string, params?: Record<string, any>) => any
  cx: (key?: string, params?: Record<string, any>) => string | undefined
  sx: (key?: string, when?: boolean, params?: Record<string, any>) => [any, any] | undefined
  // internal helpers (used by converted families during migration)
  _hook: (hookName: string) => void
  /**
   * Fires the deferred `onCreated` PT hook. Only relevant when
   * `options.deferCreated` is `true`; no-op otherwise (the hook already
   * fired). Derived composables call this after registering their own
   * immediate watchers.
   */
  _fireCreated: () => void
  _mergeProps: (...args: any[]) => any
  _load: () => void
  _loadStyles: () => void
  _loadCoreStyles: () => void
  _loadGlobalStyles: () => void
  _loadThemeStyles: () => void
  _loadScopedThemeStyles: (preset: DesignToken) => void
  _unloadScopedThemeStyles: () => void
  _themeChangeListener: (callback?: () => void) => void
  _removeThemeListeners: () => void
  _getHostInstance: (node: any) => any
  _getPropValue: (name: string) => any
  _getOptionValue: (options?: any, key?: string, params?: any) => any
  _getPTValue: (obj?: any, key?: string, params?: any, searchInDefaultPT?: boolean) => any
  _getPTSelf: (obj?: any, ...args: any[]) => any
  _getPTDatasets: (key?: string) => Record<string, string> | false
  _getPTClassValue: (...args: any[]) => any
  _getPT: (pt?: any, key?: string, callback?: any) => any
  _usePT: (pt: any, callback: any, key?: any, params?: any) => any
  _useGlobalPT: (callback: any, key?: any, params?: any) => any
  _useDefaultPT: (callback: any, key?: any, params?: any) => any
  /**
   * Host facade for converted families to `provide()` downstream — mirror the
   * legacy provide topology exactly: only components whose BaseX definition
   * provided `$pcX`/`$parentInstance` provide after conversion, e.g.
   * `provide('$pcButton', base.hostInstance)` + `provide('$parentInstance', base.hostInstance)`.
   */
  hostInstance: any
}

/**
 * Composition API equivalent of the Options API `BaseComponent.vue` backbone
 * (theming, PT hooks, `cx`/`ptm`/`ptmi`, style loading, `$parentInstance`
 * plumbing). Must be called synchronously inside `setup()`.
 */
export declare function useBaseComponent(props: Record<string, any>, options?: UseBaseComponentOptions): UseBaseComponentReturn
