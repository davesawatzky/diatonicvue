/**
 *
 * [Live Demo](https://primevue.org/)
 *
 * @module basestyle
 *
 */
import type { StyleType } from '@primeuix/styled'
import type { Style, StyleOptions } from '@primevue/core/usestyle'

export declare enum BaseClasses {
}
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
declare const baseStyle: BaseStyleModule
export default baseStyle
