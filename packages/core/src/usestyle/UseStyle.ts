/*
 * Ported from useStyleTag in @vueuse/core
 * https://github.com/vueuse
 */

import type { Ref } from 'vue'
import { isClient, isExist, setAttribute, setAttributes } from 'diatonicuix/utils/dom'
import { getCurrentInstance, nextTick, onMounted, readonly, ref, watch } from 'vue'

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

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (core D): the runtime merged in from UseStyle.js.
 *
 * The statements below are a verbatim port of UseStyle.js (AD-7: zero
 * runtime delta — every annotation/assertion is compile-time only).
 * The local interfaces give the runtime a permissive view of the
 * options bag (StyleOptions above stays the public surface) and of
 * the instance probe in tryOnMounted.
 * ------------------------------------------------------------------ */

/**
 * Runtime view of the options bag: `StyleOptions` above stays the public
 * surface, while the runtime additionally reads `first` and the three
 * lifecycle callbacks, types `document` as a Document, and feeds
 * `props` straight into `setAttributes`.
 */
interface UseStyleRuntimeOptions {
  document?: Document
  immediate?: boolean
  manual?: boolean
  name?: string
  id?: string
  media?: string
  nonce?: string
  first?: boolean
  onMounted?: (name: unknown) => void
  onUpdated?: (name: unknown) => void
  onLoad?: (event: Event, style?: { name: unknown }) => void
  props?: Record<string, unknown>
}

/**
 * Structural view of the instance probe in `tryOnMounted`: Vue 3 internal
 * instances carry no `components` member, so the check tolerates its
 * absence — the runtime behaviour is preserved as-is.
 */
interface UseStyleInstanceLike {
  components?: unknown
}

function tryOnMounted(fn: () => void, sync = true) {
  if (getCurrentInstance() && (getCurrentInstance() as unknown as UseStyleInstanceLike).components)
    onMounted(fn)
  else if (sync)
    fn()
  else nextTick(fn)
}

let _id = 0

export function useStyle(css: string, options: StyleOptions = {}): Style {
  const isLoaded = ref(false)
  const cssRef = ref(css)
  const styleRef = ref<HTMLElement | null>(null)

  const defaultDocument = isClient()
    ? window.document
    : undefined
  const {
    document = defaultDocument,
    immediate = true,
    manual = false,
    name = `style_${++_id}`,
    id = undefined,
    media = undefined,
    nonce = undefined,
    first = false,
    onMounted: onStyleMounted = undefined,
    onUpdated: onStyleUpdated = undefined,
    onLoad: onStyleLoaded = undefined,
    props = {},
  } = options as UseStyleRuntimeOptions

  let stop = () => {}

  /* @todo: Improve _options params */
  const load = (_css?: string, _props: Record<string, unknown> = {}) => {
    if (!document)
      return

    const _styleProps = {
      ...props,
      ..._props,
    }
    const [_name, _id, _nonce] = [_styleProps.name || name, _styleProps.id || id, _styleProps.nonce || nonce]

    styleRef.value = document.querySelector(`style[data-diatonicvue-style-id="${_name}"]`) as HTMLElement || document.getElementById(_id as string) as HTMLElement || document.createElement('style')

    if (!styleRef.value.isConnected) {
      cssRef.value = _css || css

      setAttributes(styleRef.value, {
        type: 'text/css',
        id: _id,
        media,
        nonce: _nonce,
      })
      first
        ? document.head.prepend(styleRef.value)
        : document.head.appendChild(styleRef.value)
      setAttribute(styleRef.value, 'data-diatonicvue-style-id', _name)
      setAttributes(styleRef.value, _styleProps)
      styleRef.value.onload = event => onStyleLoaded?.(event, { name: _name })
      onStyleMounted?.(_name)
    }

    if (isLoaded.value)
      return

    stop = watch(
      cssRef,
      (value) => {
        styleRef.value!.textContent = value
        onStyleUpdated?.(_name)
      },
      { immediate: true },
    )

    isLoaded.value = true
  }

  const unload = () => {
    if (!document || !isLoaded.value)
      return
    stop()
    isExist(styleRef.value!) && document.head.removeChild(styleRef.value!)
    isLoaded.value = false
    styleRef.value = null
  }

  if (immediate && !manual)
    tryOnMounted(load)

  /* if (!manual)
      tryOnScopeDispose(unload) */

  return {
    id,
    name,
    el: styleRef,
    css: cssRef,
    unload,
    load,
    isLoaded: readonly(isLoaded),
  } as unknown as Style
}
