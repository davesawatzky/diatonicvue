/**
 *
 * [Live Demo](https://primevue.org/)
 *
 * @module basestyle
 *
 */
import type { StyleType } from '@primeuix/styled'
import type { Style, StyleOptions } from '@primevue/core/usestyle'
import { css as Css, dt, Theme } from '@primeuix/styled'
import { style } from '@primeuix/styles/base'
import { isNotEmpty, minifyCSS, resolve } from '@primeuix/utils/object'
import { useStyle } from '@primevue/core/usestyle'

export enum BaseClasses {}

export interface BaseStyle {
  name?: string | undefined
  css?: string | undefined
  classes?: object | undefined
  inlineStyles?: object | undefined
  load?: ((style: string | ((params?: any) => string | undefined), options?: StyleOptions) => Style | object | undefined) | undefined
  getStyleSheet?: ((extendedCSS?: string, props?: Record<string, any>) => string | undefined) | undefined
}

/**
 * Runtime module shape of the default export — the concrete `base` style
 * object, and (via `extend()`) the template every component style module
 * follows. Methods are permissively typed: style objects flow through the
 * style-loading pipeline dynamically.
 */
export interface BaseStyleModule extends BaseStyle {
  style?: StyleType
  load: (style?: any, options?: any, transform?: (css: any) => any) => any
  loadCSS: (options?: any) => any
  loadStyle: (options?: any, style?: any) => any
  getCommonTheme: (params?: any) => any
  getComponentTheme: (params?: any) => any
  getDirectiveTheme: (params?: any) => any
  getPresetTheme: (preset?: any, selector?: any, params?: any) => any
  getLayerOrderThemeCSS: () => string
  getCommonThemeStyleSheet: (params?: any, props?: any) => any
  getThemeStyleSheet: (params?: any, props?: any) => any
  extend: (inStyle?: any) => any
}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (core E): the runtime merged in from BaseStyle.js.
 *
 * The statements below are a verbatim port of BaseStyle.js (AD-7: zero
 * runtime delta — every annotation/assertion is compile-time only).
 * The default export carries the `BaseStyleModule` annotation of the
 * types block above, so the generated declaration keeps emitting
 * `declare const baseStyle: BaseStyleModule` (AD-2/AD-3). The
 * erasure-only assertions mark where the runtime and the verbatim types
 * block (or the @primeuix signatures) diverge: the `css` member (a
 * function at runtime, `string` in the interface), the `string |
 * undefined` returns of `Css`/`minifyCSS` against `string` parameters,
 * the push-truthiness `reduce` accumulator, and the `resolve` operand
 * widened for the `StyleType` union (@primeuix's own `dt` signatures
 * differ between the value and the `StyleOptions` type).
 * ------------------------------------------------------------------ */

function css({ dt }: { dt: (key: string) => unknown }) {
  return `
.p-hidden-accessible {
    border: 0;
    clip: rect(0 0 0 0);
    height: 1px;
    margin: -1px;
    opacity: 0;
    overflow: hidden;
    padding: 0;
    pointer-events: none;
    position: absolute;
    white-space: nowrap;
    width: 1px;
}

.p-overflow-hidden {
    overflow: hidden;
    padding-right: ${dt('scrollbar.width')};
}
`
}

const classes = {}

const inlineStyles = {}

const baseStyle: BaseStyleModule = {
  name: 'base',
  css: css as unknown as string,
  style,
  classes,
  inlineStyles,
  load(style, options = {}, transform = cs => cs) {
    const computedStyle = transform(Css`${style}`)

    return isNotEmpty(computedStyle)
      ? useStyle(minifyCSS(computedStyle)!, { name: this.name, ...options })
      : {}
  },
  loadCSS(options = {}) {
    return this.load(this.css, options)
  },
  loadStyle(options = {}, style = '') {
    return this.load(this.style, options, (computedStyle = '') => Theme.transformCSS(options.name || this.name, `${computedStyle}${Css`${style}`}`))
  },
  getCommonTheme(params) {
    return Theme.getCommon(this.name, params)
  },
  getComponentTheme(params) {
    return Theme.getComponent(this.name, params)
  },
  getDirectiveTheme(params) {
    return Theme.getDirective(this.name, params)
  },
  getPresetTheme(preset, selector, params) {
    return Theme.getCustomPreset(this.name, preset, selector, params)
  },
  getLayerOrderThemeCSS() {
    return Theme.getLayerOrderCSS(this.name)
  },
  getStyleSheet(extendedCSS = '', props = {}) {
    if (this.css) {
      const _css = resolve(this.css, { dt }) || ''
      const _style = minifyCSS(Css`${_css}${extendedCSS}`)
      const _props = Object.entries(props)
        .reduce((acc, [k, v]) => (acc.push(`${k}="${v}"`) && acc) as string[], [] as string[])
        .join(' ')

      return isNotEmpty(_style)
        ? `<style type="text/css" data-primevue-style-id="${this.name}" ${_props}>${_style}</style>`
        : ''
    }

    return ''
  },
  getCommonThemeStyleSheet(params, props = {}) {
    return Theme.getCommonStyleSheet(this.name, params, props)
  },
  getThemeStyleSheet(params, props = {}) {
    const css = [
      Theme.getStyleSheet(this.name!, params, props),
    ]

    if (this.style) {
      const name = this.name === 'base'
        ? 'global-style'
        : `${this.name}-style`
      const _css = Css`${resolve(this.style as unknown, { dt })}`
      const _style = minifyCSS(Theme.transformCSS(name, _css!))
      const _props = Object.entries(props)
        .reduce((acc, [k, v]) => (acc.push(`${k}="${v}"`) && acc) as string[], [] as string[])
        .join(' ')

      isNotEmpty(_style) && css.push(`<style type="text/css" data-primevue-style-id="${name}" ${_props}>${_style}</style>`)
    }

    return css.join('')
  },
  extend(inStyle) {
    return {
      ...this,
      css: undefined,
      style: undefined,
      ...inStyle,
    }
  },
}

export default baseStyle
