/**
 *
 * Checkbox is an extension to standard checkbox element with theming.
 *
 *
 * @module checkbox
 *
 */
import type { DefineComponent, DesignToken, EmitFn, HintedString, PassThrough } from '@diatonicvue/core'
import type { ComponentHooks } from '@diatonicvue/core/basecomponent'
import type { PassThroughOptions } from 'diatonicvue/passthrough'
import type { VNode } from 'vue'

export type CheckboxPassThroughOptionType = CheckboxPassThroughAttributes | ((options: CheckboxPassThroughMethodOptions) => CheckboxPassThroughAttributes | string) | string | null | undefined
/**
 * Custom passthrough(pt) option method.
 */
export interface CheckboxPassThroughMethodOptions {
  /**
   * Defines instance.
   */
  instance: any
  /**
   * Defines valid properties.
   */
  props: CheckboxProps
  /**
   * Defines current inline state.
   */
  state: CheckboxState
  /**
   * Defines current options.
   */
  context: CheckboxContext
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
 * @see {@link CheckboxProps.pt}
 */
export interface CheckboxPassThroughOptions {
  /**
   * Used to pass attributes to the root's DOM element.
   */
  root?: CheckboxPassThroughOptionType
  /**
   * Used to pass attributes to the input's DOM element.
   */
  input?: CheckboxPassThroughOptionType
  /**
   * Used to pass attributes to the box's DOM element.
   */
  box?: CheckboxPassThroughOptionType
  /**
   * Used to pass attributes to the icon's DOM element.
   */
  icon?: CheckboxPassThroughOptionType
  /**
   * Used to manage all lifecycle hooks.
   * @see {@link BaseComponent.ComponentHooks}
   */
  hooks?: ComponentHooks
}
/**
 * Custom passthrough attributes for each DOM elements
 */
export interface CheckboxPassThroughAttributes {
  [key: string]: any
}
/**
 * Defines current inline state in Checkbox component.
 */
export interface CheckboxState {
  [key: string]: any
}
/**
 * Defines valid properties in Checkbox component.
 */
export interface CheckboxProps {
  /**
   * Value of the checkbox.
   * @defaultValue undefined
   */
  value?: unknown
  /**
   * Value binding of the checkbox.
   * @defaultValue undefined
   */
  modelValue?: unknown
  /**
   * The default value for the input when not controlled by `modelValue`.
   * @defaultValue undefined
   */
  defaultValue?: unknown
  /**
   * Name of the input element.
   * @defaultValue undefined
   */
  name?: string | undefined
  /**
   * Allows to select a boolean value instead of multiple values.
   * @defaultValue false
   */
  binary?: boolean
  /**
   * When present, it specifies input state as indeterminate.
   * @defaultValue false
   */
  indeterminate?: boolean | undefined
  /**
   * Defines the size of the component.
   * @defaultValue null
   */
  size?: 'small' | 'large' | undefined | null
  /**
   * Spans 100% width of the container when enabled.
   * @defaultValue null
   */
  fluid?: boolean | undefined | null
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
   * Specifies the input variant of the component.
   * @defaultValue null
   */
  variant?: HintedString<'outlined' | 'filled'> | undefined | null
  /**
   * When present, it specifies that an input field is read-only.
   * @defaultValue false
   */
  readonly?: boolean | undefined
  /**
   * When present, it specifies that the element is required.
   * @defaultValue false
   */
  required?: boolean | undefined
  /**
   * Index of the element in tabbing order.
   * @defaultValue null
   */
  tabindex?: number | undefined | null
  /**
   * Value in checked state.
   * @defaultValue true
   */
  trueValue?: unknown
  /**
   * Value in unchecked state.
   * @defaultValue false
   */
  falseValue?: unknown
  /**
   * Identifier of the underlying input element.
   * @defaultValue null
   */
  inputId?: string | undefined | null
  /**
   * Style class of the input field.
   * @defaultValue null
   */
  inputClass?: object | undefined | null
  /**
   * Inline style of the input field.
   * @defaultValue null
   */
  inputStyle?: string | object | undefined | null
  /**
   * Establishes relationships between the component and label(s) where its value should be one or more element IDs.
   * @defaultValue null
   */
  ariaLabelledby?: string | undefined | null
  /**
   * Establishes a string value that labels the component.
   * @defaultValue null
   */
  ariaLabel?: string | undefined | null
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
   * @type {CheckboxPassThroughOptions}
   * @defaultValue undefined
   */
  pt?: PassThrough<CheckboxPassThroughOptions>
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
 * Defines current options in Checkbox component.
 */
export interface CheckboxContext {
  /**
   * Current checked state of the item as a boolean.
   * @defaultValue false
   */
  checked: boolean
  /**
   * Current indeterminate state of the item as a boolean.
   * @defaultValue false
   */
  indeterminate: boolean
  /**
   * Current disabled state of the item as a boolean.
   * @defaultValue false
   */
  disabled: boolean
}
/**
 * Defines valid slots in Checkbox component.
 */
export interface CheckboxSlots {
  /**
   * Custom icon template.
   * @param {object} scope - icon slot's params.
   * @param scope.checked - State of the checkbox.
   * @param scope.indeterminate - Indeterminate state of the checkbox.
   * @param scope.class - Style class of the icon.
   * @param scope.dataP - Data attribute of the icon.
   */
  icon: (scope: {
    /**
     * State of the checkbox.
     */
    checked: boolean
    /**
     * Indeterminate state of the checkbox.
     */
    indeterminate?: boolean | undefined
    /**
     * Style class of the icon.
     */
    class: string
    /**
     * Data attribute of the icon.
     */
    dataP: string
  }) => VNode[]
}
/**
 * Defines valid emits in Checkbox component.
 */
export interface CheckboxEmitsOptions {
  /**
   * Emitted when the value changes.
   * @param {*} value - New value.
   */
  'update:modelValue': (value: any) => void
  /**
   * Emitted when the "indeterminate" changes.
   * @param {false} value - New value.
   */
  'update:indeterminate': (value: false) => void
  /**
   * Emitted when the value changes in uncontrolled mode.
   * @param {*} value - New value.
   */
  'value-change': (value: any) => void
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
export type CheckboxEmits = EmitFn<CheckboxEmitsOptions>

/**
 * **DiatonicVue - Checkbox**
 *
 * _Checkbox is an extension to standard checkbox element with theming._
 *
 * --- ---
 *
 * @group Component
 *
 */
declare const Checkbox: DefineComponent<CheckboxProps, CheckboxSlots, CheckboxEmits>

declare module 'vue' {
  export interface GlobalComponents {
    Checkbox: DefineComponent<CheckboxProps, CheckboxSlots, CheckboxEmits>
  }
}

export default Checkbox
