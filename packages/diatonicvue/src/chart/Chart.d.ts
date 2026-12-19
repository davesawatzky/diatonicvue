/**
 *
 * Chart groups a collection of contents in tabs.
 *
 *
 * @module chart
 *
 */
import type { DefineComponent, DesignToken, EmitFn, PassThrough } from '@diatonicvue/core'
import type { ComponentHooks } from '@diatonicvue/core/basecomponent'
import type { PassThroughOptions } from 'diatonicvue/passthrough'
import type { CanvasHTMLAttributes } from 'vue'

export type ChartPassThroughOptionType = ChartPassThroughAttributes | ((options: ChartPassThroughMethodOptions) => ChartPassThroughAttributes | string) | string | null | undefined
/**
 * Custom passthrough(pt) option method.
 */
export interface ChartPassThroughMethodOptions {
  /**
   * Defines instance.
   */
  instance: any
  /**
   * Defines valid properties.
   */
  props: ChartProps
  /**
   * Defines valid attributes.
   */
  attrs: Record<string, any>
  /**
   * Defines parent options.
   */
  parent: any
  /**
   * Defines passthrough(pt) options in global config.
   */
  global: object | undefined
}
/**
 * Custom passthrough(pt) options.
 * @see {@link ChartProps.pt}
 */
export interface ChartPassThroughOptions {
  /**
   * Used to pass attributes to the root's DOM element.
   */
  root?: ChartPassThroughOptionType
  /**
   * Used to pass attributes to the canvas's DOM element.
   */
  canvas?: ChartPassThroughOptionType
  /**
   * Used to manage all lifecycle hooks.
   * @see {@link BaseComponent.ComponentHooks}
   */
  hooks?: ComponentHooks
}
/**
 * Custom passthrough attributes for each DOM elements
 */
export interface ChartPassThroughAttributes {
  [key: string]: any
}
/**
 * Custom select event.
 * @see {@link ChartEmitsOptions.select}
 */
export interface ChartSelectEvent {
  /**
   * Browser event.
   */
  originalEvent: Event
  /**
   * Selected element.
   */
  element: HTMLElement | any
  /**
   * Selected dataset.
   */
  dataset: any
}
/**
 * Defines valid properties in Chart component.
 */
export interface ChartProps {
  /**
   * Type of the chart.
   * @defaultValue undefined
   */
  type?: string | undefined
  /**
   * Data to display.
   * @defaultValue undefined
   */
  data?: object | undefined
  /**
   * Options to customize the chart.
   * @defaultValue undefined
   */
  options?: object | undefined
  /**
   * Used to custom plugins of the chart.
   * @defaultValue undefined
   */
  plugins?: any[]
  /**
   * Width of the chart in non-responsive mode.
   * @defaultValue 300
   */
  width?: number | undefined
  /**
   * Height of the chart in non-responsive mode.
   * @defaultValue 150
   */
  height?: number | undefined
  /**
   * Used to pass all properties of the CanvasHTMLAttributes to canvas element inside the component.
   * @defaultValue null
   */
  canvasProps?: CanvasHTMLAttributes | undefined | null
  /**
   * It generates scoped CSS variables using design tokens for the component.
   * @defaultValue undefined
   */
  dt?: DesignToken<any>
  /**
   * Used to pass attributes to DOM elements inside the component.
   * @type {ChartPassThroughOptions}
   * @defaultValue undefined
   */
  pt?: PassThrough<ChartPassThroughOptions>
  /**
   * Used to configure passthrough(pt) options of the component.
   * @type {PassThroughOptions}
   * @defaultValue undefined
   */
  ptOptions?: PassThroughOptions
  /**
   * When enabled, it removes component related styles in the core.
   * @defaultValue false
   */
  unstyled?: boolean
}
export interface ChartSlots {
}
/**
 * Defines valid emits in Chart component.
 */
export interface ChartEmitsOptions {
  /**
   * Callback to invoke when a tab gets expanded.
   * @param {ChartSelectEvent} event - Custom select event.
   */
  select: (event: ChartSelectEvent) => void
  /**
   * Callback to invoke when chart is loaded.
   * @param {*} chart - Chart instance.
   */
  loaded: (chart: any) => void
}
export type ChartEmits = EmitFn<ChartEmitsOptions>
export interface ChartMethods {
  /**
   * Redraws the graph.
   *
   * @memberof Chart
   */
  refresh: () => void
  /**
   * Destroys the graph first and then creates it again.
   *
   * @memberof Chart
   */
  reinit: () => void
  /**
   * Returns an HTML string of a legend for that chart. The legend is generated from the legendCallback in the options.
   *
   * @memberof Chart
   */
  generateLegend: () => string | any
  /**
   * Returns Chart instance.
   *
   * @memberof Chart
   */
  getChart: () => any
}

/**
 * **DiatonicVue - Chart**
 *
 * _Chart groups a collection of contents in tabs._
 *
 * --- ---
 *
 * @group Component
 *
 */
declare const Chart: DefineComponent<ChartProps, ChartSlots, ChartEmits, ChartMethods>

declare module 'vue' {
  export interface GlobalComponents {
    Chart: DefineComponent<ChartProps, ChartSlots, ChartEmits, ChartMethods>
  }
}

export default Chart
