/**
 *
 * SelectButton is used to choose single or multiple items from a list using buttons.
 *
 *
 * @module selectbutton
 *
 */
import type { DefineComponent, DesignToken, EmitFn, HintedString, PassThrough } from '@diatonicvue/core'
import type { ComponentHooks } from '@diatonicvue/core/basecomponent'
import type { PassThroughOptions } from 'diatonicvue/passthrough'
import type { VNode } from 'vue'

export type SelectButtonPassThroughOptionType = SelectButtonPassThroughAttributes | ((options: SelectButtonPassThroughMethodOptions) => SelectButtonPassThroughAttributes | string) | string | null | undefined
/**
 * Defines current options in SelectButton component.
 */
export interface SelectButtonContext {
  /**
   * Current active state as a boolean.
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
 * Custom passthrough(pt) option method.
 */
export interface SelectButtonPassThroughMethodOptions {
  /**
   * Defines instance.
   */
  instance: any
  /**
   * Defines valid properties.
   */
  props: SelectButtonProps
  /**
   * Defines current inline state.
   */
  state: SelectButtonState
  /**
   * Defines current options.
   */
  context: SelectButtonContext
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
 * @see {@link SelectButtonProps.pt}
 */
export interface SelectButtonPassThroughOptions {
  /**
   * Used to pass attributes to the root's DOM element.
   */
  root?: SelectButtonPassThroughOptionType
  /**
   * Used to pass attributes to the ToggleButton component.
   */
  pcToggleButton?: SelectButtonPassThroughOptionType
  /**
   * Used to manage all lifecycle hooks.
   * @see {@link BaseComponent.ComponentHooks}
   */
  hooks?: ComponentHooks
}
/**
 * Custom passthrough attributes for each DOM elements
 */
export interface SelectButtonPassThroughAttributes {
  [key: string]: any
}
/**
 * Custom change event.
 * @see {@link SelectButtonEmitsOptions.change}
 */
export interface SelectButtonChangeEvent {
  /**
   * Browser event.
   */
  originalEvent: Event
  /**
   * Single value or an array of values that are selected.
   */
  value: unknown
}
/**
 * Defines current inline state in SelectButton component.
 */
export interface SelectButtonState {
  /**
   * FocusedIndex state as a number.
   */
  focusedIndex: number
}
/**
 * Defines valid properties in SelectButton component.
 */
export interface SelectButtonProps {
  /**
   * Value of the component.
   * @defaultValue undefined
   */
  modelValue?: unknown
  /**
   * The default value for the input when not controlled by `modelValue`.
   * @defaultValue undefined
   */
  defaultValue?: unknown
  /**
   * The name attribute for the element, typically used in form submissions.
   * @defaultValue undefined
   */
  name?: string | undefined
  /**
   * An array of selectitems to display as the available options.
   * @defaultValue undefined
   */
  options?: unknown[] | undefined
  /**
   * Property name or getter function to use as the label of an option.
   * @defaultValue undefined
   */
  optionLabel?: string | ((data: any) => string) | undefined
  /**
   * Property name or getter function to use as the value of an option, defaults to the option itself when not defined.
   * @defaultValue undefined
   */
  optionValue?: string | ((data: any) => any) | undefined
  /**
   * Property name or getter function to use as the disabled flag of an option, defaults to false when not defined.
   * @defaultValue undefined
   */
  optionDisabled?: string | ((data: any) => boolean) | undefined
  /**
   * When specified, allows selecting multiple values.
   * @defaultValue false
   */
  multiple?: boolean | undefined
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
   * A property to uniquely identify an option.
   * @defaultValue undefined
   */
  dataKey?: string | undefined
  /**
   * Whether selection can be cleared.
   * @defaultValue true
   */
  allowEmpty?: boolean | undefined
  /**
   * Identifier of the underlying element.
   * @defaultValue null
   */
  ariaLabelledby?: string | undefined | null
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
   * @type {SelectButtonPassThroughOptions}
   * @defaultValue undefined
   */
  pt?: PassThrough<SelectButtonPassThroughOptions>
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
 * Defines valid slots in SelectButton component.
 */
export interface SelectButtonSlots {
  /**
   * Custom content for each option.
   * @param {object} scope - option slot's params.
   * @param scope.option - Option instance
   * @param scope.index - Index of the option
   */
  option: (scope: {
    /**
     * Option instance
     */
    option: any
    /**
     * Index of the option
     */
    index: number
  }) => VNode[]
}
/**
 * Defines valid emits in SelectButton component.
 */
export interface SelectButtonEmitsOptions {
  /**
   * Emitted when the value changes.
   * @param {*} value - New value.
   */
  'update:modelValue': (value: unknown) => void
  /**
   * Emitted when the value changes in uncontrolled mode.
   * @param {*} value - New value.
   */
  'value-change': (value: unknown) => void
  /**
   * Callback to invoke on value change.
   * @param {SelectButtonChangeEvent} event - Custom change event.
   */
  'change': (event: SelectButtonChangeEvent) => void
  /**
   * Callback to invoke on focus.
   */
  'focus': (event: Event) => void
  /**
   * Callback to invoke on blur.
   * @param {Event} event - Browser event.
   */
  'blur': (event: Event) => void
}
export type SelectButtonEmits = EmitFn<SelectButtonEmitsOptions>

/**
 * **DiatonicVue - SelectButton**
 *
 * _SelectButton is used to choose single or multiple items from a list using buttons._
 *
 * --- ---
 *
 * @group Component
 *
 */
declare const SelectButton: DefineComponent<SelectButtonProps, SelectButtonSlots, SelectButtonEmits>

declare module 'vue' {
  export interface GlobalComponents {
    SelectButton: DefineComponent<SelectButtonProps, SelectButtonSlots, SelectButtonEmits>
  }
}

export default SelectButton
