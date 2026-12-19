/**
 *
 * ToggleButton is used to select a boolean value using a button.
 *
 *
 * @module togglebutton
 *
 */
import type { DefineComponent, DesignToken, EmitFn, HintedString, PassThrough } from '@diatonicvue/core'
import type { ComponentHooks } from '@diatonicvue/core/basecomponent'
import type { PassThroughOptions } from 'diatonicvue/passthrough'
import type { VNode } from 'vue'

export type ToggleButtonPassThroughOptionType<T = any> = ToggleButtonPassThroughAttributes | ((options: ToggleButtonPassThroughMethodOptions<T>) => ToggleButtonPassThroughAttributes | string) | string | null | undefined
/**
 * Custom passthrough(pt) option method.
 */
export interface ToggleButtonPassThroughMethodOptions<T = any> {
  /**
   * Defines instance.
   */
  instance: any
  /**
   * Defines valid properties.
   */
  props: ToggleButtonProps
  /**
   * Defines current options.
   */
  context: ToggleButtonContext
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
 * @see {@link ToggleButtonProps.pt}
 */
export interface ToggleButtonPassThroughOptions<T = any> {
  /**
   * Used to pass attributes to the root's DOM element.
   */
  root?: ToggleButtonPassThroughOptionType<T>
  /**
   * Used to pass attributes to the content's DOM element.
   */
  content?: ToggleButtonPassThroughOptionType<T>
  /**
   * Used to pass attributes to the icon's DOM element.
   */
  icon?: ToggleButtonPassThroughOptionType<T>
  /**
   * Used to pass attributes to the label's DOM element.
   */
  label?: ToggleButtonPassThroughOptionType<T>
  /**
   * Used to manage all lifecycle hooks.
   * @see {@link BaseComponent.ComponentHooks}
   */
  hooks?: ComponentHooks
}
/**
 * Custom passthrough attributes for each DOM elements
 */
export interface ToggleButtonPassThroughAttributes {
  [key: string]: any
}
/**
 * Defines current options in ToggleButton component.
 */
export interface ToggleButtonContext {
  /**
   * Current highlighted state as a boolean.
   * @defaultValue false
   */
  active: boolean
  /**
   * Current disabled state as a boolean.
   * @defaultValue false
   */
  disabled: boolean
}
/**
 * Defines valid properties in ToggleButton component.
 */
export interface ToggleButtonProps {
  /**
   * Value of the component.
   * @defaultValue false
   */
  modelValue?: boolean | undefined
  /**
   * The default value for the input when not controlled by `modelValue`.
   * @defaultValue undefined
   */
  defaultValue?: boolean | undefined
  /**
   * The name attribute for the element, typically used in form submissions.
   * @defaultValue undefined
   */
  name?: string | undefined
  /**
   * Icon for the on state.
   * @defaultValue undefined
   */
  onIcon?: string | undefined
  /**
   * Icon for the off state.
   * @defaultValue undefined
   */
  offIcon?: string | undefined
  /**
   * Label for the on state.
   * @defaultValue yes
   */
  onLabel?: string | undefined
  /**
   * Label for the off state.
   * @defaultValue no
   */
  offLabel?: string | undefined
  /**
   * When present, it specifies that the component should have invalid state style.
   * @defaultValue false
   */
  invalid?: boolean | undefined
  /**
   * When present, it specifies that the element should be disabled.
   * @defaultValue false
   */
  disabled?: boolean | undefined
  /**
   * Spans 100% width of the container when enabled.
   * @defaultValue null
   */
  fluid?: boolean | undefined | null
  /**
   * When present, it specifies that an input field is read-only.
   * @defaultValue false
   */
  readonly?: boolean | undefined
  /**
   * Index of the element in tabbing order.
   * @defaultValue null
   */
  tabindex?: number | string | undefined | null
  /**
   * Establishes relationships between the component and label(s) where its value should be one or more element IDs.
   * @defaultValue null
   */
  ariaLabelledby?: string | undefined | null
  /**
   * Defines a string value that labels an interactive element.
   * @defaultValue null
   */
  ariaLabel?: string | undefined | null
  /**
   * Defines the size of the component.
   * @defaultValue null
   */
  size?: HintedString<'small' | 'large'> | undefined | null
  /**
   * Form control object, typically used for handling validation and form state.
   * @defaultValue undefined
   */
  formControl?: Record<string, any> | undefined
  /**
   * It generates scoped CSS variables using design tokens for the component.
   * @defaultValue undefined
   */
  dt?: DesignToken<any>
  /**
   * Used to pass attributes to DOM elements inside the component.
   * @type {ToggleButtonPassThroughOptions}
   * @defaultValue undefined
   */
  pt?: PassThrough<ToggleButtonPassThroughOptions>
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
 * Defines valid slots in ToggleButton component.
 */
export interface ToggleButtonSlots {
  /**
   * Custom content such as icons, images and text can be placed inside the button via the default slot.
   */
  default: () => VNode[]
  /**
   * Custom icon template.
   * @param {object} scope - icon slot's params.
   * @param scope.value - Current value
   * @param scope.class - Icon style class
   */
  icon: (scope: {
    /**
     * Current value
     */
    value: boolean
    /**
     * Icon style class
     */
    class: string
  }) => VNode[]
}
/**
 * Defines valid emits in ToggleButton component.
 */
export interface ToggleButtonEmitsOptions {
  /**
   * Emitted when the value changes.
   * @param {boolean} value - New value.
   */
  'update:modelValue': (value: boolean) => void
  /**
   * Emitted when the value changes in uncontrolled mode.
   * @param {boolean} value - New value.
   */
  'value-change': (value: boolean) => void
  /**
   * Callback to invoke on value change.
   * @param {Event} event - Browser event.
   */
  'change': (event: Event) => void
  /**
   * Callback to invoke when the component receives focus.
   * @param {Event} event - Browser event.
   */
  'focus': (event: Event) => void
  /**
   * Callback to invoke when the component loses focus.
   * @param {Event} event - Browser event.
   */
  'blur': (event: Event) => void
}
export type ToggleButtonEmits = EmitFn<ToggleButtonEmitsOptions>

/**
 * **DiatonicVue - ToggleButton**
 *
 * _ToggleButton is used to select a boolean value using a button._
 *
 * --- ---
 *
 * @group Component
 *
 */
declare const ToggleButton: DefineComponent<ToggleButtonProps, ToggleButtonSlots, ToggleButtonEmits>

declare module 'vue' {
  export interface GlobalComponents {
    ToggleButton: DefineComponent<ToggleButtonProps, ToggleButtonSlots, ToggleButtonEmits>
  }
}

export default ToggleButton
