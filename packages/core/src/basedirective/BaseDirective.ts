/**
 *
 *
 * @module basedirective
 *
 */
import type { DirectiveBinding, ObjectDirective, VNode } from 'vue'
import type { DiatonicVueConfiguration, PassThroughOptions } from '../config'
import Base from '@diatonicvue/core/base'
import BaseStyle from '@diatonicvue/core/base/style'
import DiatonicVueService from '@diatonicvue/core/service'
import { Theme, ThemeService } from 'diatonicuix/styled'
import { getKeyValue, isArray, isEmpty, isFunction, isObject, isString, resolve, toCapitalCase, toFlatCase } from 'diatonicuix/utils/object'
import { uuid } from 'diatonicuix/utils/uuid'
import { mergeProps } from 'vue'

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

/* All parameters passed by the directive of Vue.js */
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

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (core C): local types for the merged runtime.
 *
 * The runtime below is a verbatim port of BaseDirective.js (AD-7: zero
 * runtime delta — every assertion/annotation below is compile-time only).
 * It is typed with `unknown` + targeted assertions instead of blanket
 * escape hatches (the core ratchet is decrease-only; the types block
 * above carries the module's only allowance).
 * ------------------------------------------------------------------ */

/**
 * Structural view of the vnode used by `_getConfig`'s fallback path. Vue 3
 * VNodes carry no `ctx` (that was Vue 2); the runtime still tolerates the
 * lookup, so the chain is typed permissively. `appContext` mirrors a real
 * VNode member to keep this interface non-weak for `VNode` assertions.
 */
interface BaseDirectiveVNodeLike {
  ctx?: {
    appContext?: {
      config?: {
        globalProperties?: {
          $diatonicvue?: { config?: DiatonicVueConfiguration }
        }
      }
    }
  }
  appContext?: unknown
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
  $diatonicvueConfig?: DiatonicVueConfiguration
  $attrSelector?: string
  defaultPT?: () => Record<string, unknown>
  isUnstyled?: () => unknown
  theme?: () => unknown
  preset?: () => unknown
  ptm?: (key?: string, params?: Record<string, unknown>) => unknown
  ptmo?: (obj?: unknown, key?: string, params?: Record<string, unknown>) => unknown
  cx?: (key?: string, params?: Record<string, unknown>) => unknown
  sx?: (key?: string, when?: boolean, params?: Record<string, unknown>) => unknown
  scopedStyleEl?: { value?: { remove?: () => void } }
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
  getCommonTheme?: () => { primitive?: { css?: string }, semantic?: { css?: string }, global?: { css?: string }, style?: string } | undefined
  getDirectiveTheme?: () => { css?: string, style?: string } | undefined
  getPresetTheme?: (preset?: unknown, selector?: string) => { css?: string } | undefined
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

/** The seven Vue directive hook names `_extend` dispatches through. */
type BaseDirectiveHookName = 'created' | 'beforeMount' | 'mounted' | 'beforeUpdate' | 'updated' | 'beforeUnmount' | 'unmounted'

/** Watch-callback slot stored on the instance (`$watchersCallback`). */
type BaseDirectiveWatchHandler = (...args: unknown[]) => unknown

/** The merged `BaseDirective` singleton surface (default export). */
interface BaseDirectiveApi {
  _getMeta: (...args: unknown[]) => [unknown, BaseDirectiveExtendOptions]
  _getConfig: (binding?: DirectiveBinding, vnode?: VNode) => DiatonicVueConfiguration | undefined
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

const BaseDirective: BaseDirectiveApi = {
  _getMeta: (...args: unknown[]) => [
    isObject(args[0])
      ? undefined
      : args[0],
    resolve(isObject(args[0])
      ? args[0]
      : args[1]) as BaseDirectiveExtendOptions,
  ],
  _getConfig: (binding, vnode) => (binding?.instance?.$diatonicvue || (vnode as BaseDirectiveVNodeLike | undefined)?.ctx?.appContext?.config?.globalProperties?.$diatonicvue)?.config,
  _getOptionValue: getKeyValue as BaseDirectiveOptionResolver,
  _getPTValue: (instance = {} as BaseDirectiveRuntimeInstance, obj = {}, key = '', params = {}, searchInDefaultPT = true) => {
    const getValue = (...args: unknown[]) => {
      const value = BaseDirective._getOptionValue(...args)

      return isString(value) || isArray(value)
        ? { class: value }
        : value
    }

    const { mergeSections = true, mergeProps: useMergeProps = false } = instance.binding?.value?.ptOptions || instance.$diatonicvueConfig?.ptOptions || {}
    const global = searchInDefaultPT
      ? BaseDirective._useDefaultPT(instance, instance.defaultPT!(), getValue, key, params)
      : undefined
    const self = BaseDirective._usePT(instance, BaseDirective._getPT(obj as Record<string, unknown>, instance.$name), getValue, key, { ...params, global: global || {} })
    const datasets = BaseDirective._getPTDatasets(instance, key)

    return mergeSections || (!mergeSections && self)
      ? (useMergeProps
          ? BaseDirective._mergeProps(instance, useMergeProps, global, self, datasets)
          : {
              ...(global as object),
              ...(self as object),
              ...datasets,
            })
      : {
          ...(self as object),
          ...datasets,
        }
  },
  _getPTDatasets(instance = {} as BaseDirectiveRuntimeInstance, key = '') {
    const datasetPrefix = 'data-pc-'

    return {
      ...(key === 'root' && {
        [`${datasetPrefix}name`]: toFlatCase(instance.$name as string),
      }),
      [`${datasetPrefix}section`]: toFlatCase(key),
    }
  },
  _getPT: (pt, key = '', callback) => {
    const getValue = (value: unknown) => {
      const computedValue = callback
        ? callback(value)
        : value
      const _key = toFlatCase(key)

      return (computedValue as Record<string, unknown>)?.[_key] ?? computedValue
    }

    return pt && Object.hasOwn(pt, '_usept')
      ? {
          _usept: pt._usept,
          originalValue: getValue(pt.originalValue),
          value: getValue(pt.value),
        }
      : getValue(pt) as Record<string, unknown>
  },
  _usePT: (instance = {} as BaseDirectiveRuntimeInstance, pt, callback, key, params) => {
    const fn: BaseDirectiveOptionResolver = value => callback!(value, key, params)

    if (pt && Object.hasOwn(pt, '_usept')) {
      const ptOptions = (pt._usept || instance.$diatonicvueConfig?.ptOptions || {}) as PassThroughOptions
      const { mergeSections = true, mergeProps: useMergeProps = false } = ptOptions
      const originalValue = fn(pt.originalValue)
      const value = fn(pt.value)

      if (originalValue === undefined && value === undefined)
        return undefined
      else if (isString(value))
        return value
      else if (isString(originalValue))
        return originalValue

      return mergeSections || (!mergeSections && value)
        ? (useMergeProps
            ? BaseDirective._mergeProps(instance, useMergeProps, originalValue, value)
            : {
                ...(originalValue as object),
                ...(value as object),
              })
        : value
    }

    return fn(pt)
  },
  _useDefaultPT: (instance = {} as BaseDirectiveRuntimeInstance, defaultPT = {}, callback, key, params) => {
    return BaseDirective._usePT(instance, defaultPT, callback, key, params)
  },
  _loadStyles: (instance = {} as BaseDirectiveRuntimeInstance, binding, vnode) => {
    const config = BaseDirective._getConfig(binding, vnode)
    const useStyleOptions = { nonce: config?.csp?.nonce }

    BaseDirective._loadCoreStyles(instance, useStyleOptions)
    BaseDirective._loadThemeStyles(instance, useStyleOptions)
    BaseDirective._loadScopedThemeStyles(instance, useStyleOptions)

    BaseDirective._removeThemeListeners(instance)

    instance.$loadStyles = () => BaseDirective._loadThemeStyles(instance, useStyleOptions)

    BaseDirective._themeChangeListener(instance.$loadStyles)
  },
  _loadCoreStyles(instance = {} as BaseDirectiveRuntimeInstance, useStyleOptions) {
    if (!Base.isStyleNameLoaded(instance.$style?.name) && instance.$style?.name) {
      BaseStyle.loadCSS(useStyleOptions)
      instance.$style?.loadCSS(useStyleOptions)

      Base.setLoadedStyleName(instance.$style!.name)
    }
  },
  _loadThemeStyles: (instance = {} as BaseDirectiveRuntimeInstance, useStyleOptions) => {
    if (instance?.isUnstyled!() || instance?.theme?.() === 'none')
      return

    // common
    if (!Theme.isStyleNameLoaded('common')) {
      const { primitive, semantic, global, style } = instance.$style?.getCommonTheme?.() || {}

      BaseStyle.load(primitive?.css, { name: 'primitive-variables', ...useStyleOptions })
      BaseStyle.load(semantic?.css, { name: 'semantic-variables', ...useStyleOptions })
      BaseStyle.load(global?.css, { name: 'global-variables', ...useStyleOptions })
      BaseStyle.loadStyle({ name: 'global-style', ...useStyleOptions }, style)

      Theme.setLoadedStyleName('common')
    }

    // directive
    if (!Theme.isStyleNameLoaded(instance.$style?.name as string) && instance.$style?.name) {
      const { css, style } = instance.$style?.getDirectiveTheme?.() || {}

      instance.$style?.load(css, { name: `${instance.$style!.name}-variables`, ...useStyleOptions })
      instance.$style?.loadStyle({ name: `${instance.$style!.name}-style`, ...useStyleOptions }, style)

      Theme.setLoadedStyleName(instance.$style!.name)
    }

    // layer order
    if (!Theme.isStyleNameLoaded('layer-order')) {
      const layerOrder = instance.$style?.getLayerOrderThemeCSS?.()

      BaseStyle.load(layerOrder, { name: 'layer-order', first: true, ...useStyleOptions })

      Theme.setLoadedStyleName('layer-order')
    }
  },
  _loadScopedThemeStyles(instance = {} as BaseDirectiveRuntimeInstance, useStyleOptions) {
    const preset = instance.preset!()

    if (preset && instance.$attrSelector) {
      const { css } = instance.$style?.getPresetTheme?.(preset, `[${instance.$attrSelector}]`) || {}
      const scopedStyle = instance.$style?.load(css, { name: `${instance.$attrSelector}-${instance.$style!.name}`, ...useStyleOptions })

      instance.scopedStyleEl = (scopedStyle as { el?: { value?: { remove?: () => void } } }).el
    }
  },
  _themeChangeListener(callback = () => {}) {
    Base.clearLoadedStyleNames()
    ThemeService.on('theme:change', callback)
  },
  _removeThemeListeners(instance = {} as BaseDirectiveRuntimeInstance) {
    ThemeService.off('theme:change', instance.$loadStyles!)
    instance.$loadStyles = undefined
  },
  _hook: (directiveName, hookName, el, binding, vnode, prevVnode) => {
    const name = `on${toCapitalCase(hookName)}`
    const config = BaseDirective._getConfig(binding, vnode)
    const instance = el?.$instance
    const selfHook = BaseDirective._usePT(instance, BaseDirective._getPT(binding?.value?.pt, directiveName), BaseDirective._getOptionValue, `hooks.${name}`) as ((...args: unknown[]) => void) | undefined
    const defaultHook = BaseDirective._useDefaultPT(instance, config?.pt?.directives?.[directiveName], BaseDirective._getOptionValue, `hooks.${name}`) as ((...args: unknown[]) => void) | undefined
    const options = { el, binding, vnode, prevVnode }

    selfHook?.(instance, options)
    defaultHook?.(instance, options)
  },

  _mergeProps(instance = {} as BaseDirectiveRuntimeInstance, fn, ...args) {
    return isFunction(fn)
      ? fn(...args)
      : mergeProps(...(args as Parameters<typeof mergeProps>))
  },
  _extend: (name, options = {}) => {
    const handleHook = (hook: BaseDirectiveHookName, el: BaseDirectiveHostElement, binding: DirectiveBinding, vnode: VNode, prevVnode: VNode | null | undefined) => {
      el._$instances = el._$instances || {}

      const config = BaseDirective._getConfig(binding, vnode)
      const $prevInstance = el._$instances[name] || {}
      const $options = isEmpty($prevInstance)
        ? {
            ...options,
            ...options?.methods,
          }
        : {}

      el._$instances[name] = {
        ...$prevInstance,
        /* new instance variables to pass in directive methods */
        $name: name,
        $host: el,
        $binding: binding,
        $modifiers: binding?.modifiers,
        $value: binding?.value,
        $el: $prevInstance.$el || el || undefined,
        $style: {
          classes: undefined,
          inlineStyles: undefined,
          load: () => {},
          loadCSS: () => {},
          loadStyle: () => {},
          ...options?.style,
        },
        $diatonicvueConfig: config,
        $attrSelector: el.$pd?.[name]?.attrSelector,
        /* computed instance variables */
        defaultPT: () => BaseDirective._getPT(config?.pt, undefined, value => (value as { directives?: Record<string, unknown> })?.directives?.[name]),
        isUnstyled: () => (el._$instances[name]?.$binding?.value?.unstyled !== undefined
          ? el._$instances[name]?.$binding?.value?.unstyled
          : config?.unstyled),
        theme: () => el._$instances[name]?.$diatonicvueConfig?.theme,
        preset: () => el._$instances[name]?.$binding?.value?.dt,
        /* instance's methods */
        ptm: (key = '', params = {}) => BaseDirective._getPTValue(el._$instances[name], el._$instances[name]?.$binding?.value?.pt, key, { ...params }),
        ptmo: (obj = {}, key = '', params = {}) => BaseDirective._getPTValue(el._$instances[name], obj, key, params, false),
        cx: (key = '', params = {}) => (!el._$instances[name]?.isUnstyled!()
          ? BaseDirective._getOptionValue(el._$instances[name]?.$style?.classes, key, { ...params })
          : undefined),
        sx: (key = '', when = true, params = {}) => (when
          ? BaseDirective._getOptionValue(el._$instances[name]?.$style?.inlineStyles, key, { ...params })
          : undefined),
        ...$options,
      }

      el.$instance = el._$instances[name] // pass instance data to hooks
      el.$instance[hook]?.(el, binding, vnode, prevVnode) // handle hook in directive implementation
      el[`$${name}`] = el.$instance // expose all options with $<directive_name>
      BaseDirective._hook(name, hook, el, binding, vnode, prevVnode) // handle hooks during directive uses (global and self-definition)

      el.$pd ||= {}
      el.$pd[name] = { ...el.$pd?.[name], name, instance: el._$instances[name] }
    }

    const handleWatchers = (el: BaseDirectiveHostElement) => {
      const instance = el._$instances[name]
      const watchers = instance?.watch

      const handleWatchConfig = ({ newValue, oldValue }: { newValue?: unknown, oldValue?: unknown }) => watchers?.config?.call(instance, newValue, oldValue)

      const handleWatchConfigRipple = ({ newValue, oldValue }: { newValue?: unknown, oldValue?: unknown }) => watchers?.['config.ripple']?.call(instance, newValue, oldValue)

      instance.$watchersCallback = { 'config': handleWatchConfig as BaseDirectiveWatchHandler, 'config.ripple': handleWatchConfigRipple as BaseDirectiveWatchHandler }

      // for 'config'
      watchers?.config?.call(instance, instance?.$diatonicvueConfig)
      DiatonicVueService.on('config:change', handleWatchConfig as (evt: unknown) => void)

      // for 'config.ripple'
      watchers?.['config.ripple']?.call(instance, instance?.$diatonicvueConfig?.ripple)
      DiatonicVueService.on('config:ripple:change', handleWatchConfigRipple as (evt: unknown) => void)
    }

    const stopWatchers = (el: BaseDirectiveHostElement) => {
      const watchers = el._$instances[name].$watchersCallback

      if (watchers) {
        DiatonicVueService.off('config:change', watchers.config as (evt: unknown) => void)
        DiatonicVueService.off('config:ripple:change', watchers['config.ripple'] as (evt: unknown) => void)
        el._$instances[name].$watchersCallback = undefined
      }
    }

    return {
      created: (el, binding, vnode, prevVnode) => {
        el.$pd ||= {}
        el.$pd[name] = {
          name,
          attrSelector: uuid('pd'),
        }
        handleHook('created', el, binding, vnode, prevVnode)
      },
      beforeMount: (el, binding, vnode, prevVnode) => {
        BaseDirective._loadStyles(el.$pd[name]?.instance, binding, vnode)
        handleHook('beforeMount', el, binding, vnode, prevVnode)
        handleWatchers(el)
      },
      mounted: (el, binding, vnode, prevVnode) => {
        BaseDirective._loadStyles(el.$pd[name]?.instance, binding, vnode)
        handleHook('mounted', el, binding, vnode, prevVnode)
      },
      beforeUpdate: (el, binding, vnode, prevVnode) => {
        handleHook('beforeUpdate', el, binding, vnode, prevVnode)
      },
      updated: (el, binding, vnode, prevVnode) => {
        BaseDirective._loadStyles(el.$pd[name]?.instance, binding, vnode)
        handleHook('updated', el, binding, vnode, prevVnode)
      },
      beforeUnmount: (el, binding, vnode, prevVnode) => {
        stopWatchers(el)
        BaseDirective._removeThemeListeners(el.$pd[name]?.instance)
        handleHook('beforeUnmount', el, binding, vnode, prevVnode)
      },
      unmounted: (el, binding, vnode, prevVnode) => {
        el.$pd[name]?.instance?.scopedStyleEl?.value?.remove()
        handleHook('unmounted', el, binding, vnode, prevVnode)
      },
    }
  },
  extend: (...args) => {
    const [name, options] = BaseDirective._getMeta(...args)

    return {
      extend: (..._args) => {
        const [_name, _options] = BaseDirective._getMeta(..._args)

        return BaseDirective.extend(_name, {
          ...options,
          ...options?.methods,
          ..._options,
        })
      },
      ...BaseDirective._extend(name as string, options),
    }
  },
}

export default BaseDirective
