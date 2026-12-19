/**
 *
 * Password displays strength indicator for password fields.
 *
 *
 * @module password
 *
 */
import type { DefineComponent, DesignToken, EmitFn, HintedString, Nullable, PassThrough } from '@diatonicvue/core'
import type { ComponentHooks } from '@diatonicvue/core/basecomponent'
import type { InputTextPassThroughOptions } from 'diatonicvue/inputtext'
import type { PassThroughOptions } from 'diatonicvue/passthrough'
import type { HTMLAttributes, InputHTMLAttributes, TransitionProps, VNode } from 'vue'

export type PasswordPassThroughOptionType = PasswordPassThroughAttributes | ((options: PasswordPassThroughMethodOptions) => PasswordPassThroughAttributes | string) | string | null | undefined
export type PasswordPassThroughTransitionType = TransitionProps | ((options: PasswordPassThroughMethodOptions) => TransitionProps) | undefined
/**
 * Custom passthrough(pt) option method.
 */
export interface PasswordPassThroughMethodOptions {
  /**
   * Defines instance.
   */
  instance: any
  /**
   * Defines valid properties.
   */
  props: PasswordProps
  /**
   * Defines current inline state.
   */
  state: PasswordState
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
 * Custom shared passthrough(pt) option method.
 */
export interface PasswordSharedPassThroughMethodOptions {
  /**
   * Defines valid properties.
   */
  props: PasswordProps
  /**
   * Defines current inline state.
   */
  state: PasswordState
}
/**
 * Custom passthrough(pt) options.
 * @see {@link PasswordProps.pt}
 */
export interface PasswordPassThroughOptions {
  /**
   * Used to pass attributes to the root's DOM element.
   */
  root?: PasswordPassThroughOptionType
  /**
   * Used to pass attributes to the InputText component.
   * @see {@link InputTextPassThroughOptions}
   */
  pcInputText?: InputTextPassThroughOptions<PasswordSharedPassThroughMethodOptions>
  /**
   * Used to pass attributes to the mask icon's DOM element.
   */
  maskIcon?: PasswordPassThroughOptionType
  /**
   * Used to pass attributes to the unmask icon's DOM element.
   */
  unmaskIcon?: PasswordPassThroughOptionType
  /**
   * Used to pass attributes to the clear icon's DOM element.
   */
  clearIcon?: PasswordPassThroughOptionType
  /**
   * Used to pass attributes to the overlay's DOM element.
   */
  overlay?: PasswordPassThroughOptionType
  /**
   * Used to pass attributes to the overlay's content DOM element.
   */
  content?: PasswordPassThroughOptionType
  /**
   * Used to pass attributes to the meter's DOM element.
   */
  meter?: PasswordPassThroughOptionType
  /**
   * Used to pass attributes to the meter label's DOM element.
   */
  meterLabel?: PasswordPassThroughOptionType
  /**
   * Used to pass attributes to the meter text's DOM element.
   */
  meterText?: PasswordPassThroughOptionType
  /**
   * Used to pass attributes to the hidden accessible DOM element.
   */
  hiddenAccesible?: PasswordPassThroughOptionType
  /**
   * Used to manage all lifecycle hooks.
   * @see {@link BaseComponent.ComponentHooks}
   */
  hooks?: ComponentHooks
  /**
   * Used to control Vue Transition API.
   */
  transition?: PasswordPassThroughTransitionType
}
/**
 * Custom passthrough attributes for each DOM elements
 */
export interface PasswordPassThroughAttributes {
  [key: string]: any
}
/**
 * Defines current inline state in Password component.
 */
export interface PasswordState {
  /**
   * Current overlay visible state as a boolean.
   * @defaultValue false
   */
  overlayVisible: boolean
  /**
   * Current overlay visible state as a boolean.
   * @see {@link PasswordMeterStateOptions}
   */
  meter: PasswordMeterStateOptions
  /**
   * Current info test state as a string.
   */
  infoText: string
  /**
   * Current focused state as a boolean.
   * @defaultValue false
   */
  focused: boolean
  /**
   * Current unmasked state as a boolean.
   * @defaultValue false
   */
  unmasked: boolean
}
export interface PasswordMeterStateOptions {
  /**
   * Current strength of the meter state as a string.
   */
  strength: string
  /**
   * Current width of the meter state as a string.
   */
  width: string
}
/**
 * Defines valid properties in Password component.
 */
export interface PasswordProps extends Omit<InputHTMLAttributes, 'size' | 'autofocus' | 'placeholder' | 'ariaLabelledby' | 'ariaLabel'> {
  /**
   * Value of the component.
   * @defaultValue undefined
   */
  modelValue?: Nullable<string>
  /**
   * The default value for the input when not controlled by `modelValue`.
   * @defaultValue undefined
   */
  defaultValue?: Nullable<string>
  /**
   * The name attribute for the element, typically used in form submissions.
   * @defaultValue undefined
   */
  name?: string | undefined
  /**
   * Text to prompt password entry. Defaults to DiatonicVue Locale configuration.
   * @defaultValue null
   */
  promptLabel?: string | undefined | null
  /**
   * Regex for a medium level password.
   * @defaultValue ^(((?=.*[a-z])(?=.*[A-Z]))|((?=.*[a-z])(?=.*[0-9]))|((?=.*[A-Z])(?=.*[0-9])))(?=.{6,})
   */
  mediumRegex?: string | RegExp | undefined
  /**
   * Regex for a strong level password.
   * @defaultValue ^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.{8,})
   */
  strongRegex?: string | RegExp | undefined
  /**
   * Text for a weak password. Defaults to DiatonicVue Locale configuration.
   * @defaultValue null
   */
  weakLabel?: string | undefined | null
  /**
   * Text for a medium password. Defaults to DiatonicVue Locale configuration.
   * @defaultValue null
   */
  mediumLabel?: string | undefined | null
  /**
   * Text for a strong password. Defaults to DiatonicVue Locale configuration.
   * @defaultValue null
   */
  strongLabel?: string | undefined | null
  /**
   * Whether to show the strength indicator or not.
   * @defaultValue true
   */
  feedback?: boolean | undefined
  /**
   * A valid query selector or an HTMLElement to specify where the overlay gets attached.
   * @defaultValue body
   */
  appendTo?: HintedString<'body' | 'self'> | undefined | HTMLElement
  /**
   * Whether to show an icon to display the password as plain text.
   * @defaultValue false
   */
  toggleMask?: boolean | undefined
  /**
   * Icon to hide displaying the password as plain text.
   * @defaultValue undefined
   */
  hideIcon?: string | undefined
  /**
   * Icon to hide displaying the password as plain text.
   * @defaultValue undefined
   */
  maskIcon?: string | undefined
  /**
   * Icon to show displaying the password as plain text.
   * @defaultValue undefined
   */
  showIcon?: string | undefined
  /**
   * Icon to show displaying the password as plain text.
   * @defaultValue undefined
   */
  unmaskIcon?: string | undefined
  /**
   * When enabled, a clear icon is displayed to clear the value.
   * @defaultValue false
   */
  showClear?: boolean | undefined
  /**
   * Defines the size of the component.
   * @defaultValue null
   */
  size?: HintedString<'small' | 'large'> | undefined | null
  /**
   * When present, it specifies that the component should have invalid state style.
   * @defaultValue false
   */
  invalid?: boolean | undefined
  /**
   * When present, it specifies that the component should be disabled.
   * @defaultValue false
   */
  disabled?: boolean | undefined
  /**
   * Specifies the input variant of the component.
   * @defaultValue null
   */
  variant?: HintedString<'outlined' | 'filled'> | undefined | null
  /**
   * Placeholder text for the input.
   * @defaultValue null
   */
  placeholder?: string | undefined | null
  /**
   * When present, it specifies that an input field must be filled out before submitting the form.
   * @defaultValue false
   */
  required?: boolean | undefined
  /**
   * Spans 100% width of the container when enabled.
   * @defaultValue null
   */
  fluid?: boolean | undefined | null
  /**
   * When present, it specifies that an input element should automatically get focus when the page loads.
   * @defaultValue null
   */
  autofocus?: boolean | undefined | null
  /**
   * Identifier of the underlying input element.
   * @defaultValue null
   */
  inputId?: string | undefined | null
  /**
   * Inline style of the input field.
   * @defaultValue null
   */
  inputStyle?: object | undefined | null
  /**
   * Style class of the input field.
   * @defaultValue null
   */
  inputClass?: string | object | undefined | null
  /**
   * Used to pass all properties of the HTMLInputElement to the focusable input element inside the component.
   * @defaultValue null
   */
  inputProps?: InputHTMLAttributes | undefined | null
  /**
   * Identifier of the underlying overlay panel element.
   * @defaultValue null
   */
  panelId?: string | undefined | null
  /**
   * Style class of the overlay panel.
   * @defaultValue null
   */
  panelClass?: string | object | undefined | null
  /**
   * Inline style of the overlay panel.
   * @defaultValue null
   */
  panelStyle?: object | undefined | null
  /**
   * Used to pass all properties of the HTMLDivElement to the overlay panel inside the component.
   * @defaultValue null
   */
  panelProps?: HTMLAttributes | undefined | null
  /**
   * Identifier of the underlying overlay element.
   * @defaultValue null
   */
  overlayId?: string | undefined | null
  /**
   * Style class of the overlay.
   * @defaultValue null
   */
  overlayClass?: string | object | undefined | null
  /**
   * Inline style of the overlay.
   * @defaultValue null
   */
  overlayStyle?: object | undefined | null
  /**
   * Used to pass all properties of the HTMLDivElement to the overlay inside the component.
   * @defaultValue null
   */
  overlayProps?: HTMLAttributes | undefined | null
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
   * @type {PasswordPassThroughOptions}
   * @defaultValue undefined
   */
  pt?: PassThrough<PasswordPassThroughOptions>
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
 * Defines valid slots in Password component.
 */
export interface PasswordSlots {
  /**
   * Custom header template.
   */
  header: () => VNode[]
  /**
   * Custom footer template.
   */
  footer: () => VNode[]
  /**
   * Custom content template.
   */
  content: () => VNode[]
  /**
   * @deprecated since v4.0. Use 'maskicon' slot instead.
   * Custom mask icon template.
   * @param {object} scope - hideicon slot's params.
   * @param scope.toggleCallback - Mask icon click event
   */
  hideicon: (scope: {
    /**
     * Mask icon click event
     */
    toggleCallback: () => void
  }) => VNode[]
  /**
   * Custom hide icon template.
   * @param {object} scope - maskicon slot's params.
   * @param scope.toggleCallback - Mask icon click event
   */
  maskicon: (scope: {
    /**
     * Mask icon click event
     */
    toggleCallback: () => void
  }) => VNode[]
  /**
   * @deprecated since v4.0. use 'unmaskicon' slot instead.
   * Custom unmask icon template.
   * @param {object} scope - showicon slot's params.
   * @param scope.toggleCallback - Unmask icon click event
   */
  showicon: (scope: {
    /**
     * Unmask icon click event
     */
    toggleCallback: () => void
  }) => VNode[]
  /**
   * Custom unmask icon template.
   * @param {object} scope - showicon slot's params.
   * @param scope.toggleCallback - Unmask icon click event
   */
  unmaskicon: (scope: {
    /**
     * Unmask icon click event
     */
    toggleCallback: () => void
  }) => VNode[]
  /**
   * Custom clear icon template.
   * @param {object} scope - clear icon slot's params.
   * @param scope.clearCallback - Clear icon click function.
   */
  clearicon: (scope: {
    /**
     * Clear icon click function.
     * @param {Event} event - Browser event
     */
    clearCallback: (event: Event) => void
  }) => VNode[]
}
/**
 * Defines valid emits in Password component.
 */
export interface PasswordEmitsOptions {
  /**
   * Emitted when the value changes.
   * @param {string} value - New value.
   */
  'update:modelValue': (value: string) => void
  /**
   * Emitted when the value changes in uncontrolled mode.
   * @param {string} value - New value.
   */
  'value-change': (value: string) => void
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
  /**
   * Callback to invoke when the component is invalid.
   * @param {Event} event - Validation event.
   */
  'invalid': (event: Event) => void
}
export type PasswordEmits = EmitFn<PasswordEmitsOptions>

/**
 * **DiatonicVue - Password**
 *
 * _Password displays strength indicator for password fields._
 *
 * --- ---
 *
 * @group Component
 *
 */
declare const Password: DefineComponent<PasswordProps, PasswordSlots, PasswordEmits>

declare module 'vue' {
  export interface GlobalComponents {
    Password: DefineComponent<PasswordProps, PasswordSlots, PasswordEmits>
  }
}

export default Password
