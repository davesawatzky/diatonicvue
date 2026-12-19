/**
 *
 * Chip represents people using icons, labels and images.
 *
 *
 * @module chip
 *
 */
import type { DefineComponent, DesignToken, EmitFn, PassThrough } from '@diatonicvue/core'
import type { ComponentHooks } from '@diatonicvue/core/basecomponent'
import type { PassThroughOptions } from 'diatonicvue/passthrough'
import type { VNode } from 'vue'

export type ChipPassThroughOptionType<T = any> = ChipPassThroughAttributes | ((options: ChipPassThroughMethodOptions<T>) => ChipPassThroughAttributes | string) | string | null | undefined
/**
 * Custom passthrough(pt) option method.
 */
export interface ChipPassThroughMethodOptions<T> {
  /**
   * Defines instance.
   */
  instance: any
  /**
   * Defines valid properties.
   */
  props: ChipProps
  /**
   * Defines current inline state.
   */
  state: ChipState
  /**
   * Defines valid attributes.
   */
  attrs: Record<string, any>
  /**
   * Defines parent options.
   */
  parent: T
  /**
   * Defines passthrough(pt) options in global config.
   */
  global: object | undefined
}
/**
 * Custom passthrough(pt) options.
 * @see {@link ChipProps.pt}
 */
export interface ChipPassThroughOptions<T = any> {
  /**
   * Used to pass attributes to the root's DOM element.
   */
  root?: ChipPassThroughOptionType<T>
  /**
   * Used to pass attributes to the image's DOM element.
   */
  image?: ChipPassThroughOptionType<T>
  /**
   * Used to pass attributes to the icon's DOM element.
   */
  icon?: ChipPassThroughOptionType<T>
  /**
   * Used to pass attributes to the label' DOM element.
   */
  label?: ChipPassThroughOptionType<T>
  /**
   * Used to pass attributes to the removeIcon's DOM element.
   */
  removeIcon?: ChipPassThroughOptionType<T>
  /**
   * Used to manage all lifecycle hooks.
   * @see {@link BaseComponent.ComponentHooks}
   */
  hooks?: ComponentHooks
}
/**
 * Custom passthrough attributes for each DOM elements
 */
export interface ChipPassThroughAttributes {
  [key: string]: any
}
/**
 * Defines current inline state in Chip component.
 */
export interface ChipState {
  /**
   * Current visible state as a boolean.
   * @defaultValue true
   */
  visible: boolean
}
/**
 * Defines valid properties in Chip component.
 */
export interface ChipProps {
  /**
   * Defines the text to display.
   * @defaultValue null
   */
  label?: string | number | null
  /**
   * Defines the icon to display.
   * @defaultValue null
   */
  icon?: string | null
  /**
   * Defines the image to display.
   * @defaultValue null
   */
  image?: string | null
  /**
   * Whether to display a remove icon.
   * @defaultValue false
   */
  removable?: boolean
  /**
   * Icon of the remove element.
   * @defaultValue undefined
   */
  removeIcon?: string
  /**
   * It generates scoped CSS variables using design tokens for the component.
   * @defaultValue undefined
   */
  dt?: DesignToken<any>
  /**
   * Used to pass attributes to DOM elements inside the component.
   * @type {ChipPassThroughOptions}
   * @defaultValue undefined
   */
  pt?: PassThrough<ChipPassThroughOptions>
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
/**
 * Defines valid slots in Chip component.
 */
export interface ChipSlots {
  /**
   * Content can easily be customized with the default slot instead of using the built-in modes.
   */
  default: () => VNode[]
  /**
   * Custom icon template.
   */
  icon: () => VNode[]
  /**
   * Custom remove icon template of chip component.
   * @param {object} scope - remove icon slot's params.
   * @param scope.removeCallback - Remove icon click event
   * @param scope.keydownCallback - Remove icon keydown event
   */
  removeicon: (scope: {
    /**
     * Remove icon click event
     * @param {Event} event - Browser event
     */
    removeCallback: (event: Event) => void
    /**
     * Remove icon keydown event
     * @param {Event} event - Browser event
     */
    keydownCallback: (event: Event) => void
  }) => VNode[]
}
/**
 * Defines valid properties in Chip component.
 */
export interface ChipEmitsOptions {
  /**
   * Callback to invoke when a chip is removed.
   * @param {Event} event - Browser event.
   */
  remove: (event: Event) => void
}
export type ChipEmits = EmitFn<ChipEmitsOptions>

/**
 * **DiatonicVue - Chip**
 *
 * _Chip represents people using icons, labels and images._
 *
 * --- ---
 *
 * @group Component
 *
 */
declare const Chip: DefineComponent<ChipProps, ChipSlots, ChipEmits>

declare module 'vue' {
  export interface GlobalComponents {
    Chip: DefineComponent<ChipProps, ChipSlots, ChipEmits>
  }
}

export default Chip
