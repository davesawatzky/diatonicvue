/**
 * @deprecated since v4. Use the new structure of Accordion instead.
 *
 * AccordionTab is a helper component for Accordion.
 *
 *
 * @module accordiontab
 *
 */
import type { DefineComponent, DesignToken, EmitFn, PassThrough } from '@diatonicvue/core'
import type { PassThroughOptions } from 'diatonicvue/passthrough'
import type { AnchorHTMLAttributes, HTMLAttributes, TransitionProps, VNode } from 'vue'

export type AccordionTabPassThroughOptionType = AccordionTabPassThroughAttributes | ((options: AccordionTabPassThroughMethodOptions) => AccordionTabPassThroughAttributes | string) | string | null | undefined
export type AccordionTabPassThroughTransitionType = TransitionProps | ((options: AccordionTabPassThroughMethodOptions) => TransitionProps) | undefined
/**
 * Custom passthrough(pt) option method.
 */
export interface AccordionTabPassThroughMethodOptions {
  /**
   * Defines instance.
   */
  instance: any
  /**
   * Defines valid properties.
   */
  props: AccordionTabProps
  /**
   * Defines valid attributes.
   */
  attrs: Record<string, any>
  /**
   * Defines parent options.
   */
  parent: any
  /**
   * Defines current options.
   */
  context: AccordionTabContext
  /**
   * Defines passthrough(pt) options in global config.
   */
  global: object | undefined
}
/**
 * Custom passthrough(pt) options.
 * @see {@link AccordionTabProps.pt}
 */
export interface AccordionTabPassThroughOptions {
  /**
   * Used to pass attributes to the root's DOM element.
   */
  root?: AccordionTabPassThroughOptionType
  /**
   * Used to pass attributes to the header's DOM element.
   */
  header?: AccordionTabPassThroughOptionType
  /**
   * Used to pass attributes to the headeraction's DOM element.
   */
  headerAction?: AccordionTabPassThroughOptionType
  /**
   * Used to pass attributes to the headericon's DOM element.
   */
  headerIcon?: AccordionTabPassThroughOptionType
  /**
   * Used to pass attributes to the headertitle's DOM element.
   */
  headerTitle?: AccordionTabPassThroughOptionType
  /**
   * Used to pass attributes to the toggleablecontent's DOM element.
   */
  toggleableContent?: AccordionTabPassThroughOptionType
  /**
   * Used to pass attributes to the content's DOM element.
   */
  content?: AccordionTabPassThroughOptionType
  /**
   * Used to control Vue Transition API.
   */
  transition?: AccordionTabPassThroughTransitionType
}
/**
 * Custom passthrough attributes for each DOM elements
 */
export interface AccordionTabPassThroughAttributes {
  [key: string]: any
}
/**
 * Defines valid properties in AccordionTab component.
 */
export interface AccordionTabProps {
  /**
   * Orientation of tab headers.
   * @defaultValue undefined
   */
  header?: string | undefined
  /**
   * Inline style of the tab header.
   * @defaultValue undefined
   */
  headerStyle?: any
  /**
   * Style class of the tab header.
   * @defaultValue undefined
   */
  headerClass?: any
  /**
   * Used to pass all properties of the HTMLDivElement to the tab header.
   * @defaultValue undefined
   */
  headerProps?: HTMLAttributes | undefined
  /**
   * Used to pass all properties of the HTMLAnchorElement to the focusable anchor element inside the tab header.
   * @defaultValue undefined
   */
  headerActionProps?: AnchorHTMLAttributes | undefined
  /**
   * Inline style of the tab content.
   * @defaultValue undefined
   */
  contentStyle?: any
  /**
   * Style class of the tab content.
   * @defaultValue undefined
   */
  contentClass?: any
  /**
   * Used to pass all properties of the HTMLDivElement to the tab content.
   * @defaultValue undefined
   */
  contentProps?: HTMLAttributes | undefined
  /**
   * Whether the tab is disabled.
   * @defaultValue false
   */
  disabled?: boolean | undefined
  /**
   * It generates scoped CSS variables using design tokens for the component.
   * @defaultValue undefined
   */
  dt?: DesignToken<any>
  /**
   * Used to pass attributes to DOM elements inside the component.
   * @type {AccordionTabPassThroughOptions}
   * @defaultValue undefined
   */
  pt?: PassThrough<AccordionTabPassThroughOptions>
  /**
   * Used to configure passthrough(pt) options of the component.
   * @type {PassThroughOptions}
   * @defaultValue undefined
   */
  ptOptions?: PassThroughOptions
}
/**
 * Defines current options in AccordionTab component.
 */
export interface AccordionTabContext {
  /**
   * Current index of the tab.
   */
  index: number
  /**
   * Count of tabs
   */
  count: number
  /**
   * Whether the tab is first.
   */
  first: boolean
  /**
   * Whether the tab is last.
   */
  last: boolean
  /**
   * Whether the tab is active.
   */
  active: boolean
}
/**
 * Defines valid slots in AcordionTab slots.
 */
export interface AccordionTabSlots {
  /**
   * Default slot for content.
   */
  default: () => VNode[]
  /**
   * Custom content for the title section of a AccordionTab is defined using the header template.
   */
  header: () => VNode[]
  /**
   * Custom icon for the header section of a AccordionTab is defined using the headericon template.
   * @param {object} scope - header slot's params.
   * @param scope.index - Index of the tab
   * @param scope.active - Whether the tab is active
   */
  headericon: (scope: {
    /**
     * Index of the tab
     */
    index: number
    /**
     * Whether the tab is active
     * @param {number} index - Index of the tab
     */
    active: (index: number) => void
  }) => VNode[]
}
/**
 * Defines valid emits in AcordionTab component.
 */
export interface AccordionTabEmitsOptions {
}
export type AccordionTabEmits = EmitFn<AccordionTabEmitsOptions>

/**
 * @deprecated since v4. Use the new structure of Accordion instead.
 *
 * **DiatonicVue - AccordionTab**
 *
 * _AccordionTab is a helper component for Accordion._
 *
 * --- ---
 *
 * @group Component
 *
 */
declare const AccordionTab: DefineComponent<AccordionTabProps, AccordionTabSlots, AccordionTabEmits>

declare module 'vue' {
  export interface GlobalComponents {
    AccordionTab: DefineComponent<AccordionTabProps, AccordionTabSlots, AccordionTabEmits>
  }
}

export default AccordionTab
