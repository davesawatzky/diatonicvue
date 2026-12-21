import type { ComponentInternalInstance, PropType, Ref } from 'vue'
import type { DiatonicVueConfiguration, PassThroughOptions } from '../config'
import type { DesignToken } from '../index'
import Base from '@diatonicvue/core/base'
import BaseStyle from '@diatonicvue/core/base/style'
import BaseComponentStyle from '@diatonicvue/core/basecomponent/style'
import { useAttrSelector } from '@diatonicvue/core/useattrselector'
import { Theme, ThemeService } from 'diatonicuix/styled'
import { findSingle, isElement } from 'diatonicuix/utils/dom'
import { getKeyValue, isArray, isFunction, isNotEmpty, isString, resolve, toCamelCase, toFlatCase } from 'diatonicuix/utils/object'
import { computed, getCurrentInstance, inject, mergeProps, onBeforeMount, onBeforeUnmount, onBeforeUpdate, onMounted, onUnmounted, onUpdated, shallowRef, unref, useAttrs, watch } from 'vue'

/**
 * Base prop surface every component extending BaseComponent declares today.
 * `<script setup>` has no props inheritance, so converted components must
 * spread these into their own `defineProps` (plus `defineOptions({ name })` —
 * the SFC compiler only sets `__name`, while PT resolution reads `type.name`).
 */
export const baseComponentProps = {
  pt: {
    type: Object,
    default: undefined,
  },
  ptOptions: {
    type: Object as PropType<PassThroughOptions>,
    default: undefined,
  },
  unstyled: {
    type: Boolean,
    default: undefined,
  },
  dt: {
    type: Object,
    default: undefined,
  },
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
 *
 * Lifecycle order mirrors the Options API backbone:
 * 1. `beforeCreate` PT hooks + `$attrSelector`/`uid` (top of this call)
 * 2. immediate watchers (`isUnstyled`, then `dt`)
 * 3. `_hook('onCreated')` — the `created()` equivalent
 *
 * `$params.instance` (and `ptmo`/`globalPT`/`defaultPT` resolve calls) receive
 * `hostInstance` — a Proxy facade reading target → props → exposed (unwrapped)
 * → globalProperties → component proxy — because `<script setup>` proxies do
 * not expose setup bindings, while style files and PT callbacks read the
 * component's own members through the instance. The same facade is assigned to
 * `instance.exposed`, so template refs see it too (props, exposed members,
 * facade members, `$` builtins) — the Options API leaked its whole instance
 * through refs; the facade is the deliberate public subset.
 */
export function useBaseComponent(props: Record<string, any>, options: UseBaseComponentOptions = {}): UseBaseComponentReturn {
  const instance = getCurrentInstance()

  if (!instance)
    throw new Error('[DiatonicVue] useBaseComponent() must be called inside setup().')

  const attrs = useAttrs()
  // Attrs reads go through the PUBLIC INSTANCE PROXY, mirroring the Options
  // API original's `this.$attrs`: the proxy getter UNCONDITIONALLY registers
  // `track(instance.attrs, 'get', '')` (runtime-core PublicInstanceProxyHandlers),
  // which is the dep `updateProps` triggers (`trigger(instance.attrs, 'set',
  // '')`) when fallthrough attrs change. The `useAttrs()` proxy only tracks
  // per-key reads, so `Object.entries(attrs)` over an EMPTY attrs snapshot
  // registered no dep at all — the ptmi attrs merge went stale when a parent
  // later added a fallthrough attr (ToggleButton spec catch:
  // `setProps({ style })` never reached the root).
  // NB: `$params.parent.attrs` keeps the facade read — a converted parent
  // facade has no track hook (tracked core follow-up), but the data itself is
  // a live object reference.
  const $trackedAttrs = (): Record<string, any> => instance.proxy?.$attrs || attrs || {}
  const parentInstance = inject<any>('$parentInstance', undefined)
  const globalProperties = instance.appContext.config.globalProperties
  const componentName = (instance.type as any).name
  const $diatonicvueConfig = computed(() => globalProperties.$diatonicvue?.config)

  // beforeCreate equivalent — runs first, before the immediate watchers and
  // `_hook('onCreated')`, mirroring the Options API order (beforeCreate ->
  // immediate watchers -> created).
  {
    const _usept = props.pt?._usept
    const originalValue = _usept ? props.pt?.originalValue?.[componentName] : undefined
    const value = _usept ? props.pt?.value?.[componentName] : props.pt

    ;(value || originalValue)?.hooks?.onBeforeCreate?.()

    const _useptInConfig = $diatonicvueConfig.value?.pt?._usept
    const originalValueInConfig = _useptInConfig ? globalProperties.$diatonicvue?.config?.pt?.originalValue : undefined
    const valueInConfig = _useptInConfig ? globalProperties.$diatonicvue?.config?.pt?.value : globalProperties.$diatonicvue?.config?.pt

    ;(valueInConfig || originalValueInConfig)?.[componentName]?.hooks?.onBeforeCreate?.()
  }

  // --- identity (rest of beforeCreate: $attrSelector + uid) ---
  const $attrSelector = useAttrSelector()
  const uid = attrs.id || $attrSelector.replace('pc', 'pv_id_')
  const hostName = options.hostName ?? (instance.type as any).hostName
  const styleOption = options.style ?? (instance.type as any).style

  // --- mutable internals (plain closure state; not reactive in the original) ---
  const rootEl = shallowRef<Element | null | undefined>(undefined)
  let scopedStyleEl: any
  // Listener handle for the scoped-theme reload; the dt watcher assigns it and
  // the cleanups `off` it — possibly before assignment (immediate watcher).
  // EventBusOptions.off rejects undefined in its signature, but the runtime
  // tolerates it (splice(indexOf(x) >>> 0) on a miss is a no-op), so the off
  // call sites assert; the assertion is compile-time only.
  let _themeScopedListener: (() => void) | undefined
  // host facade — assigned below once every computed it exposes exists; all
  // reads happen lazily (computed callbacks / proxy getters), so the late
  // assignment is safe.
  let hostInstance: any

  // --- computeds ---
  const $name = computed(() => hostName || componentName)

  const $theme = computed(() => $diatonicvueConfig.value?.theme)

  const isUnstyled = computed(() => (props.unstyled !== undefined
    ? props.unstyled
    : $diatonicvueConfig.value?.unstyled))

  const $id = computed(() => attrs.id || uid)

  const $inProps = computed(() => {
    // vnode props keep the template's casing (`:default-value` stays
    // `default-value`) while resolved props are camelCase, so normalize before
    // matching; otherwise kebab bindings are silently dropped and consumers
    // like `controlled` detection misjudge uncontrolled holders.
    const nodePropKeys = Object.keys(instance.vnode?.props || {}).map(toCamelCase)

    return Object.fromEntries(Object.entries(props).filter(([k]) => nodePropKeys?.includes(k)))
  })

  /**
   * Walks the `$parentInstance` chain. `node` is either an Options API public
   * instance (legacy BaseX wrappers) or a composable host facade (converted
   * families); both expose `$.type.name`, `$parentInstance`, `$props`,
   * `$attrs`, `$data` and (as getters) `$style`.
   */
  const $getHostInstance = (node: any): any => {
    return node
      ? (hostName
          ? (node.$.type.name === hostName
              ? node
              : $getHostInstance(node.$parentInstance))
          : node.$parentInstance)
      : undefined
  }

  const $style = computed(() => {
    return {
      classes: undefined,
      inlineStyles: undefined,
      load: () => {},
      loadCSS: () => {},
      loadStyle: () => {},
      ...($getHostInstance(hostInstance) || {}).$style,
      ...styleOption,
    }
  })

  const $styleOptions = computed(() => ({ nonce: $diatonicvueConfig.value?.csp?.nonce }))

  const $params = computed(() => {
    const parent = $getHostInstance(hostInstance) || (instance.proxy as any).$parent

    return {
      instance: hostInstance,
      props,
      state: options.state ?? {},
      attrs: $trackedAttrs(),
      parent: {
        instance: parent,
        props: parent?.$props,
        state: parent?.$data,
        attrs: parent?.$attrs,
      },
    }
  })

  /**
   * The host facade: behaves like the component's own public instance, so PT/
   * style callbacks and injected `$pcX`/`$parentInstance` consumers see the
   * same surface Options API `this` provided. Read order mirrors Vue's public
   * instance proxy: internal target → props → exposed (unwrapped) →
   * globalProperties → component proxy (covers `$emit`/`$options`/... infra).
   */
  hostInstance = new Proxy({
    $: instance,
    $parentInstance: parentInstance,
    $props: props,
    // Tracked read (see $trackedAttrs) — mirrors the original's `this.$attrs`
    // (public-proxy getter) so style callbacks reading `instance.$attrs.*`
    // (Galleria/Paginator patterns) register the same dep. Static capture of
    // the useAttrs() proxy would hand out a live object but never track.
    get $attrs() { return $trackedAttrs() },
    $data: options.state ?? {},
    $slots: instance.slots,
    // NB: a getter, not a captured value — `setRef` REPLACES `instance.refs`
    // (EMPTY_OBJ → {}) on first template-ref set, which happens AFTER the
    // facade is created during setup(). Capturing `instance.refs` here would
    // hand consumers the stale empty object (MultiSelect spec's
    // `wrapper.vm.$refs.container` regression). Mirrors the public-instance
    // proxy's dynamic `$refs` read.
    get $refs() { return instance.refs },
    uid,
    $attrSelector,
    ptm,
    ptmi,
    ptmo,
    cx,
    sx,
    get $style() { return $style.value },
    get $id() { return $id.value },
    get $inProps() { return $inProps.value },
    get $theme() { return $theme.value },
    get $styleOptions() { return $styleOptions.value },
    get $diatonicvueConfig() { return $diatonicvueConfig.value },
    get $name() { return $name.value },
    get $params() { return $params.value },
    get isUnstyled() { return isUnstyled.value },
    get $el() { return instance.proxy?.$el },
    get rootEl() { return rootEl.value },
  }, {
    get(target, key) {
      if (key in target)
        return (target as any)[key]

      if (key in props)
        return props[key as string]

      const exposed = options.exposed

      if (exposed && key in exposed)
        return unref(exposed[key as string])

      if (globalProperties && key in globalProperties)
        return globalProperties[key as string]

      return (instance.proxy as any)?.[key]
    },
    has(target, key) {
      return key in target
        || key in props
        || (options.exposed
          ? key in options.exposed
          : false)
        || (globalProperties
          ? key in globalProperties
          : false)
        || (instance.proxy
          ? key in instance.proxy
          : false)
    },
  })

  // Template-ref channel: Vue hands component template refs
  // `getComponentPublicInstance()`, which for `<script setup>` resolves
  // through `instance.exposed` (always `{}` without `defineExpose`) wrapped in
  // `proxyRefs` with a `publicPropertiesMap` fallback. Assigning the facade
  // makes refs see the same surface as PT/style callbacks and injected
  // `$pcX`/`$parentInstance` consumers: props, `exposed` members (unwrapped),
  // facade members, and `$` builtins. NB: a component calling `defineExpose()`
  // after this replaces the ref surface (standard Vue semantics) — converted
  // components should extend the `exposed` option instead.
  instance.exposed = hostInstance

  const globalPT = computed(() => _getPT($diatonicvueConfig.value?.pt, undefined, (value: any) => resolve(value, { instance: hostInstance })))

  const defaultPT = computed(() => _getPT($diatonicvueConfig.value?.pt, undefined, (value: any) => _getOptionValue(value, $name.value, { ...$params.value }) || resolve(value, { ...$params.value })))

  const $_attrsPT = computed(() => Object.entries($trackedAttrs())
    .filter(([key]) => key?.startsWith('pt:'))
    .reduce((result, [key, value]) => {
      const [, ...rest] = key.split(':')

      rest?.reduce((currentObj, nestedKey, index, array) => {
        !currentObj[nestedKey] && (currentObj[nestedKey] = index === array.length - 1
          ? value
          : {})

        return currentObj[nestedKey]
      }, result)

      return result
    }, {} as Record<string, any>))

  const $_attrsWithoutPT = computed(() => Object.entries($trackedAttrs())
    .filter(([key]) => !key?.startsWith('pt:'))
    .reduce((acc, [key, value]) => {
      acc[key] = value

      return acc
    }, {} as Record<string, any>))

  // --- PT helpers (1:1 with BaseComponent methods) ---
  function _mergeProps(fn: any, ...args: any[]) {
    return isFunction(fn)
      ? fn(...args)
      : mergeProps(...args)
  }

  function _getOptionValue(opt: any, key = '', params: any = {}) {
    return getKeyValue(opt, key, params)
  }

  function _getPropValue(name: string) {
    return props[name] || $getHostInstance(hostInstance)?.[name]
  }

  function _getPT(pt: any, key = '', callback?: any) {
    const getValue = (value: any, checkSameKey = false) => {
      const computedValue = callback
        ? callback(value)
        : value
      const _key = toFlatCase(key)
      const _cKey = toFlatCase($name.value)

      return (checkSameKey
        ? (_key !== _cKey
            ? computedValue?.[_key]
            : undefined)
        : computedValue?.[_key]) ?? computedValue
    }

    return pt && Object.hasOwn(pt, '_usept')
      ? {
          _usept: pt._usept,
          originalValue: getValue(pt.originalValue),
          value: getValue(pt.value),
        }
      : getValue(pt, true)
  }

  function _getPTClassValue(...args: [opt: any, key?: any, params?: any]) {
    const value = _getOptionValue(...args)

    return isString(value) || isArray(value)
      ? { class: value }
      : value
  }

  function _getPTSelf(obj: any = {}, ...args: [callback: any, key?: any, params?: any]) {
    return mergeProps(
      _usePT(_getPT(obj, $name.value), ...args), // Exp; <component :pt="{}"
      _usePT($_attrsPT.value, ...args), // Exp; <component :pt:[passthrough_key]:[attribute]="{value}" or <component :pt:[passthrough_key]="() =>{value}"
    )
  }

  function _getPTDatasets(key = '') {
    const datasetPrefix = 'data-pc-'
    const isExtended = key === 'root' && isNotEmpty(props.pt?.['data-pc-section'])

    return (
      key !== 'transition' && {
        ...(key === 'root' && {
          [`${datasetPrefix}name`]: toFlatCase(isExtended ? props.pt?.['data-pc-section'] : componentName),
          ...(isExtended && {
            [`${datasetPrefix}extend`]: toFlatCase(componentName),
          }),
          [`${$attrSelector}`]: '',
        }),
        [`${datasetPrefix}section`]: toFlatCase(key),
      }
    )
  }

  function _getPTValue(obj: any = {}, key = '', params: any = {}, searchInDefaultPT = true) {
    const searchOut = /./.test(key) && !!params[key.split('.')[0]]
    const { mergeSections = true, mergeProps: useMergeProps = false } = _getPropValue('ptOptions') || $diatonicvueConfig.value?.ptOptions || {}
    const global = searchInDefaultPT
      ? (searchOut
          ? _useGlobalPT(_getPTClassValue, key, params)
          : _useDefaultPT(_getPTClassValue, key, params))
      : undefined
    const self = searchOut
      ? undefined
      : _getPTSelf(obj, _getPTClassValue, key, { ...params, global: global || {} })
    const datasets = _getPTDatasets(key)

    return mergeSections || (!mergeSections && self)
      ? (useMergeProps
          ? _mergeProps(useMergeProps, global, self, datasets)
          : {
              ...global,
              ...self,
              ...datasets,
            })
      : {
          ...self,
          ...datasets,
        }
  }

  function _usePT(pt: any, callback: any, key?: any, params?: any) {
    const fn = (value: any) => callback(value, key, params)

    if (pt && Object.hasOwn(pt, '_usept')) {
      const { mergeSections = true, mergeProps: useMergeProps = false } = pt._usept || $diatonicvueConfig.value?.ptOptions || {}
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
            ? _mergeProps(useMergeProps, originalValue, value)
            : {
                ...originalValue,
                ...value,
              })
        : value
    }

    return fn(pt)
  }

  function _useGlobalPT(callback: any, key?: any, params?: any) {
    return _usePT(globalPT.value, callback, key, params)
  }

  function _useDefaultPT(callback: any, key?: any, params?: any) {
    return _usePT(defaultPT.value, callback, key, params)
  }

  // --- style loading (1:1 with BaseComponent methods) ---
  function _loadCoreStyles() {
    if (!Base.isStyleNameLoaded($style.value?.name) && $style.value?.name) {
      BaseComponentStyle.loadCSS($styleOptions.value)

      if (styleOption)
        $style.value.loadCSS($styleOptions.value)

      Base.setLoadedStyleName($style.value.name)
    }
  }

  function _loadGlobalStyles() {
    const globalCSS = _useGlobalPT(_getOptionValue, 'global.css', $params.value)

    if (isNotEmpty(globalCSS))
      BaseStyle.load(globalCSS, { name: 'global', ...$styleOptions.value })
  }

  function _load() {
    if (!Base.isStyleNameLoaded('base')) {
      BaseStyle.loadCSS($styleOptions.value)
      _loadGlobalStyles()

      Base.setLoadedStyleName('base')
    }

    _loadThemeStyles()
  }

  function _loadThemeStyles() {
    if (isUnstyled.value || $theme.value === 'none')
      return

    // common
    if (!Theme.isStyleNameLoaded('common')) {
      const { primitive, semantic, global, style } = $style.value?.getCommonTheme?.() || {}

      BaseStyle.load(primitive?.css, { name: 'primitive-variables', ...$styleOptions.value })
      BaseStyle.load(semantic?.css, { name: 'semantic-variables', ...$styleOptions.value })
      BaseStyle.load(global?.css, { name: 'global-variables', ...$styleOptions.value })
      BaseStyle.loadStyle({ name: 'global-style', ...$styleOptions.value }, style)

      Theme.setLoadedStyleName('common')
    }

    // component
    if (!Theme.isStyleNameLoaded($style.value?.name) && $style.value?.name) {
      const { css, style } = $style.value?.getComponentTheme?.() || {}

      $style.value?.load(css, { name: `${$style.value.name}-variables`, ...$styleOptions.value })
      $style.value?.loadStyle({ name: `${$style.value.name}-style`, ...$styleOptions.value }, style)

      Theme.setLoadedStyleName($style.value.name)
    }

    // layer order
    if (!Theme.isStyleNameLoaded('layer-order')) {
      const layerOrder = $style.value?.getLayerOrderThemeCSS?.()

      BaseStyle.load(layerOrder, { name: 'layer-order', first: true, ...$styleOptions.value })

      Theme.setLoadedStyleName('layer-order')
    }
  }

  function _loadScopedThemeStyles(preset: DesignToken) {
    const { css } = $style.value?.getPresetTheme?.(preset, `[${$attrSelector}]`) || {}
    const scopedStyle = $style.value?.load(css, { name: `${$attrSelector}-${$style.value.name}`, ...$styleOptions.value })

    scopedStyleEl = scopedStyle.el
  }

  function _unloadScopedThemeStyles() {
    scopedStyleEl?.value?.remove()
  }

  function _themeChangeListener(callback: () => void = () => {}) {
    Base.clearLoadedStyleNames()
    ThemeService.on('theme:change', callback)
  }

  function _removeThemeListeners() {
    ThemeService.off('theme:change', _loadCoreStyles)
    ThemeService.off('theme:change', _load)
    ThemeService.off('theme:change', _themeScopedListener!)
  }

  function _loadStyles() {
    _load()
    _themeChangeListener(_load)
  }

  // --- PT hooks (lifecycle 1:1 mapping) ---
  function _hook(hookName: string) {
    if (!hostName) {
      const selfHook = _usePT(_getPT(props.pt, componentName), _getOptionValue, `hooks.${hookName}`)
      const defaultHook = _useDefaultPT(_getOptionValue, `hooks.${hookName}`)

      selfHook?.()
      defaultHook?.()
    }
  }

  // --- watchers (immediate, 1:1 with the Options watch block) ---
  // NB: callback form — vue 3.5 typings only declare the (source, cb, options)
  // overloads; the options-object form does not type-check (runtime still
  // supports it, but setup() code should use the typed form anyway).
  watch(isUnstyled, (newValue) => {
    ThemeService.off('theme:change', _loadCoreStyles)

    if (!newValue) {
      _loadCoreStyles()
      _themeChangeListener(_loadCoreStyles) // update styles with theme settings
    }
  }, { immediate: true })

  watch(() => props.dt, (newValue: any) => {
    ThemeService.off('theme:change', _themeScopedListener!)

    if (newValue) {
      _loadScopedThemeStyles(newValue)
      _themeScopedListener = () => _loadScopedThemeStyles(newValue)
      _themeChangeListener(_themeScopedListener)
    }
    else {
      _unloadScopedThemeStyles()
    }
  }, { immediate: true })

  // created equivalent — fires after the immediate watchers, matching the
  // Options API order (beforeCreate -> immediate watchers -> created).
  // Deferred when a derived composable needs to register its own immediate
  // watchers first (Options API `extends` order: base watchers -> derived
  // watchers -> created).
  if (!options.deferCreated)
    _hook('onCreated')

  // --- lifecycle hooks ---
  onBeforeMount(() => {
    // @deprecated - remove in v5
    const el = instance.proxy?.$el

    rootEl.value = findSingle((isElement(el)
      ? el
      : el?.parentElement) as Element, `[${$attrSelector}]`)

    if (rootEl.value) {
      ;(rootEl.value as any).$pc = { name: componentName, attrSelector: $attrSelector, ...$params.value }
    }

    _loadStyles()
    _hook('onBeforeMount')
  })

  onMounted(() => {
    _hook('onMounted')
  })

  onBeforeUpdate(() => {
    _hook('onBeforeUpdate')
  })

  onUpdated(() => {
    _hook('onUpdated')
  })

  onBeforeUnmount(() => {
    _hook('onBeforeUnmount')
  })

  onUnmounted(() => {
    _removeThemeListeners()
    _unloadScopedThemeStyles()
    _hook('onUnmounted')
  })

  // --- public PT API ---
  function ptm(key = '', params: Record<string, any> = {}) {
    return _getPTValue(props.pt, key, {
      ...$params.value,
      ...params,
    })
  }

  function ptmi(key = '', params: Record<string, any> = {}) {
    // inheritAttrs:true
    const merged = mergeProps($_attrsWithoutPT.value, ptm(key, params))

    Object.hasOwn(merged, 'id') && (merged.id ??= $id.value)

    return merged
  }

  function ptmo(obj: Record<string, any> = {}, key = '', params: Record<string, any> = {}) {
    return _getPTValue(obj, key, { instance: hostInstance, ...params }, false)
  }

  function cx(key = '', params: Record<string, any> = {}) {
    return !isUnstyled.value
      ? (_getOptionValue($style.value.classes, key, {
          ...$params.value,
          ...params,
        }) as string | undefined)
      : undefined
  }

  function sx(key = '', when = true, params: Record<string, any> = {}): [any, any] | undefined {
    if (when) {
      const self = _getOptionValue($style.value.inlineStyles, key, {
        ...$params.value,
        ...params,
      })
      const base = _getOptionValue(BaseComponentStyle.inlineStyles, key, {
        ...$params.value,
        ...params,
      })

      return [base, self]
    }

    return undefined
  }

  return {
    // identity / state
    instance,
    $attrSelector,
    uid,
    rootEl,
    // computeds
    isUnstyled,
    $id,
    $inProps,
    $theme,
    $style,
    $styleOptions,
    $diatonicvueConfig,
    $name,
    $params,
    globalPT,
    defaultPT,
    $_attrsPT,
    $_attrsWithoutPT,
    // public PT API
    ptm,
    ptmi,
    ptmo,
    cx,
    sx,
    // internal helpers (used by converted families during migration)
    _hook,
    _fireCreated: () => _hook('onCreated'),
    _mergeProps,
    _load,
    _loadStyles,
    _loadCoreStyles,
    _loadGlobalStyles,
    _loadThemeStyles,
    _loadScopedThemeStyles,
    _unloadScopedThemeStyles,
    _themeChangeListener,
    _removeThemeListeners,
    _getHostInstance: $getHostInstance,
    _getPropValue,
    _getOptionValue,
    _getPTValue,
    _getPTSelf,
    _getPTDatasets,
    _getPTClassValue,
    _getPT,
    _usePT,
    _useGlobalPT,
    _useDefaultPT,
    // host facade for converted families to `provide()` downstream
    hostInstance,
  }
}
