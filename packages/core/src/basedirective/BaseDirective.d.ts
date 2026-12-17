/**
 *
 * [Live Demo](https://primevue.org/)
 *
 * @module basedirective
 *
 */
import type { DirectiveBinding, ObjectDirective, VNode } from 'vue'
import type { PrimeVueConfiguration } from '../config'

export interface DirectiveInstance<T = any, V = any> {
  $name: string | undefined
  $host: T
  $binding: DirectiveBinding<V>
  $el: HTMLElement | undefined
  $css?: {
    classes?: undefined
    inlineStyles?: undefined
    loadStyle?: () => void
  }
  defaultPT: any
  isUnstyled: boolean
  [key: string]: any
}
export interface DirectiveOptions<T = any, Prev = VNode<any, T> | null, V = any> {
  el: T
  binding: DirectiveBinding<V>
  vnode: VNode<any, T>
  prevVNode: Prev
}
export interface DirectiveHooks<T = any, V = any> {
  onCreated?: (instance: DirectiveInstance<T, V> | undefined, options: DirectiveOptions<T, null, V>) => void
  onBeforeMount?: (instance: DirectiveInstance<T, V> | undefined, options: DirectiveOptions<T, null, V>) => void
  onMounted?: (instance: DirectiveInstance<T, V> | undefined, options: DirectiveOptions<T, null, V>) => void
  onBeforeUpdate?: (instance: DirectiveInstance<T, V> | undefined, options: DirectiveOptions<T, VNode<any, T>, V>) => void
  onUpdated?: (instance: DirectiveInstance<T, V> | undefined, options: DirectiveOptions<T, VNode<any, T>, V>) => void
  onBeforeUnmount?: (instance: DirectiveInstance<T, V> | undefined, options: DirectiveOptions<T, null, V>) => void
  onUnmounted?: (instance: DirectiveInstance<T, V> | undefined, options: DirectiveOptions<T, null, V>) => void
}
export interface BaseDirectivePassThroughOptions {
  hooks?: DirectiveHooks
}
/** A directive host element carrying the per-directive instance registry. */
interface BaseDirectiveHostElement {
  _$instances: Record<string, BaseDirectiveRuntimeInstance>
  $instance?: BaseDirectiveRuntimeInstance
  $pd?: Record<string, BaseDirectivePdEntry>
  [key: string]: unknown
}
/** Per-directive passthrough-descriptor registry entry (`el.$pd[name]`). */
interface BaseDirectivePdEntry {
  name?: string
  attrSelector?: string
  instance?: BaseDirectiveRuntimeInstance
}
/** The per-element directive instance built by `_extend` (runtime shape). */
interface BaseDirectiveRuntimeInstance {
  $name?: string
  $host?: unknown
  $binding?: DirectiveBinding
  binding?: DirectiveBinding
  $modifiers?: Record<string, boolean | undefined>
  $value?: unknown
  $el?: unknown
  $style?: BaseDirectiveRuntimeStyle
  $primevueConfig?: PrimeVueConfiguration
  $attrSelector?: string
  defaultPT?: () => Record<string, unknown>
  isUnstyled?: () => unknown
  theme?: () => unknown
  preset?: () => unknown
  ptm?: (key?: string, params?: Record<string, unknown>) => unknown
  ptmo?: (obj?: unknown, key?: string, params?: Record<string, unknown>) => unknown
  cx?: (key?: string, params?: Record<string, unknown>) => unknown
  sx?: (key?: string, when?: boolean, params?: Record<string, unknown>) => unknown
  scopedStyleEl?: {
    value?: {
      remove?: () => void
    }
  }
  $loadStyles?: (() => void) | undefined
  $watchersCallback?: Record<string, BaseDirectiveWatchHandler | undefined>
  watch?: Record<string, ((...args: unknown[]) => void) | undefined>
  created?: (...args: unknown[]) => void
  beforeMount?: (...args: unknown[]) => void
  mounted?: (...args: unknown[]) => void
  beforeUpdate?: (...args: unknown[]) => void
  updated?: (...args: unknown[]) => void
  beforeUnmount?: (...args: unknown[]) => void
  unmounted?: (...args: unknown[]) => void
  [key: string]: unknown
}
/** The `$style` object assembled in `_extend` (option-supplied style module). */
interface BaseDirectiveRuntimeStyle {
  name?: string
  classes?: unknown
  inlineStyles?: unknown
  load: (style?: unknown, options?: unknown) => unknown
  loadCSS: (options?: unknown) => unknown
  loadStyle: (options?: unknown, style?: unknown) => unknown
  getCommonTheme?: () => {
    primitive?: {
      css?: string
    }
    semantic?: {
      css?: string
    }
    global?: {
      css?: string
    }
    style?: string
  } | undefined
  getDirectiveTheme?: () => {
    css?: string
    style?: string
  } | undefined
  getPresetTheme?: (preset?: unknown, selector?: string) => {
    css?: string
  } | undefined
  getLayerOrderThemeCSS?: () => string | undefined
  [key: string]: unknown
}
/** Options accepted by `extend`/`_extend` (directive definition + style). */
interface BaseDirectiveExtendOptions {
  methods?: Record<string, unknown>
  style?: BaseDirectiveRuntimeStyle
  [key: string]: unknown
}
/** The result of `extend` — recursive directive object (chained `.extend`). */
interface BaseDirectiveExtendResult extends ObjectDirective {
  extend: (...args: unknown[]) => BaseDirectiveExtendResult
}
/** Resolves an option value out of a (possibly nested) object tree. */
type BaseDirectiveOptionResolver = (...args: unknown[]) => unknown
/** Watch-callback slot stored on the instance (`$watchersCallback`). */
type BaseDirectiveWatchHandler = (...args: unknown[]) => unknown
/** The merged `BaseDirective` singleton surface (default export). */
interface BaseDirectiveApi {
  _getMeta: (...args: unknown[]) => [unknown, BaseDirectiveExtendOptions]
  _getConfig: (binding?: DirectiveBinding, vnode?: VNode) => PrimeVueConfiguration | undefined
  _getOptionValue: BaseDirectiveOptionResolver
  _getPTValue: (instance?: BaseDirectiveRuntimeInstance, obj?: unknown, key?: string, params?: Record<string, unknown>, searchInDefaultPT?: boolean) => unknown
  _getPTDatasets: (instance?: BaseDirectiveRuntimeInstance, key?: string) => Record<string, string>
  _getPT: (pt?: Record<string, unknown>, key?: string, callback?: BaseDirectiveOptionResolver) => Record<string, unknown>
  _usePT: (instance?: BaseDirectiveRuntimeInstance, pt?: Record<string, unknown>, callback?: BaseDirectiveOptionResolver, key?: string, params?: Record<string, unknown>) => unknown
  _useDefaultPT: (instance?: BaseDirectiveRuntimeInstance, defaultPT?: Record<string, unknown>, callback?: BaseDirectiveOptionResolver, key?: string, params?: Record<string, unknown>) => unknown
  _loadStyles: (instance?: BaseDirectiveRuntimeInstance, binding?: DirectiveBinding, vnode?: VNode) => void
  _loadCoreStyles: (instance?: BaseDirectiveRuntimeInstance, useStyleOptions?: Record<string, unknown>) => void
  _loadThemeStyles: (instance?: BaseDirectiveRuntimeInstance, useStyleOptions?: Record<string, unknown>) => void
  _loadScopedThemeStyles: (instance?: BaseDirectiveRuntimeInstance, useStyleOptions?: Record<string, unknown>) => void
  _themeChangeListener: (callback?: () => void) => void
  _removeThemeListeners: (instance?: BaseDirectiveRuntimeInstance) => void
  _hook: (directiveName: string, hookName: string, el: BaseDirectiveHostElement, binding: DirectiveBinding, vnode: VNode, prevVnode: VNode | null | undefined) => void
  _mergeProps: (instance?: BaseDirectiveRuntimeInstance, fn?: unknown, ...args: unknown[]) => unknown
  _extend: (name: string, options?: BaseDirectiveExtendOptions) => ObjectDirective
  extend: (...args: unknown[]) => BaseDirectiveExtendResult
}
declare const BaseDirective: BaseDirectiveApi
export default BaseDirective
