/**
 *
 * TabPanels is a helper component for Tabs component.
 *
 *
 * @module tabpanels
 *
 */
import type { DefineComponent, DesignToken, EmitFn, PassThrough } from '@diatonicvue/core'
import type { ComponentHooks } from '@diatonicvue/core/basecomponent'
import type { PassThroughOptions } from 'diatonicvue/passthrough'
import type { VNode } from 'vue'

export type TabPanelsPassThroughOptionType = TabPanelsPassThroughAttributes | ((options: TabPanelsPassThroughMethodOptions) => TabPanelsPassThroughAttributes | string) | string | null | undefined
/**
 * Custom passthrough(pt) option method.
 */
export interface TabPanelsPassThroughMethodOptions {
  /**
   * Defines instance.
   */
  instance: any
  /**
   * Defines valid properties.
   */
  props: TabPanelsProps
  /**
   * Defines current options.
   */
  context: TabPanelsContext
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
 * @see {@link TabPanelsProps.pt}
 */
export interface TabPanelsPassThroughOptions {
  /**
   * Used to pass attributes to the root's DOM element.
   */
  root?: TabPanelsPassThroughOptionType
  /**
   * Used to manage all lifecycle hooks.
   * @see {@link BaseComponent.ComponentHooks}
   */
  hooks?: ComponentHooks
}
export interface TabPanelsPassThroughAttributes {
  [key: string]: any
}
/**
 * Defines valid properties in TabPanels component.
 */
export interface TabPanelsProps {
  /**
   * It generates scoped CSS variables using design tokens for the component.
   * @defaultValue undefined
   */
  dt?: DesignToken<any>
  /**
   * Used to pass attributes to DOM elements inside the component.
   * @type {TabPanelsPassThroughOptions}
   * @defaultValue undefined
   */
  pt?: PassThrough<TabPanelsPassThroughOptions>
  /**
   * Used to configure passthrough(pt) options of the component.
   * @type {PassThroughOptions}
   * @defaultValue undefined
   */
  ptOptions?: PassThroughOptions
}
/**
 * Defines current options in TabPanels component.
 */
export interface TabPanelsContext {
  [key: string]: any
}
/**
 * Defines valid slots in TabPanels slots.
 */
export interface TabPanelsSlots {
  /**
   * Custom content template.
   */
  default: () => VNode[]
}
export interface TabPanelsEmitsOptions {
}
export type TabPanelsEmits = EmitFn<TabPanelsEmitsOptions>

/**
 * **DiatonicVue - TabPanels**
 *
 * _TabPanels is a helper component for Tabs component._
 *
 * --- ---
 *
 * @group Component
 *
 */
declare const TabPanels: DefineComponent<TabPanelsProps, TabPanelsSlots, TabPanelsEmits>

declare module 'vue' {
  export interface GlobalComponents {
    TabPanels: DefineComponent<TabPanelsProps, TabPanelsSlots, TabPanelsEmits>
  }
}

export default TabPanels
