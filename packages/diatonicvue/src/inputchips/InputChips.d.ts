/**
 *
 * InputChips is used to enter multiple values on an input field.
 *
 *
 * @module inputchips
 *
 */
import type { DefineComponent, DesignToken, EmitFn, HintedString, PassThrough } from '@diatonicvue/core'
import type { ComponentHooks } from '@diatonicvue/core/basecomponent'
import type { ChipPassThroughOptions } from 'diatonicvue/chip'
import type { PassThroughOptions } from 'diatonicvue/passthrough'
import type { InputHTMLAttributes, VNode } from 'vue'

export type InputChipsPassThroughOptionType = InputChipsPassThroughAttributes | ((options: InputChipsPassThroughMethodOptions) => InputChipsPassThroughAttributes | string) | string | null | undefined
/**
 * Custom passthrough(pt) option method.
 */
export interface InputChipsPassThroughMethodOptions {
  /**
   * Defines instance.
   */
  instance: any
  /**
   * Defines valid properties.
   */
  props: InputChipsProps
  /**
   * Defines current inline state.
   */
  state: InputChipsState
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
export interface InputChipsSharedPassThroughMethodOptions {
  /**
   * Defines valid properties.
   */
  props: InputChipsProps
  /**
   * Defines current inline state.
   */
  state: InputChipsState
}
/**
 * Custom add event.
 * @see {@link InputChipsEmitsOptions.add}
 */
export interface InputChipsAddEvent {
  /**
   * Browser event.
   */
  originalEvent: Event
  /**
   * Added/Removed item value.
   */
  value: unknown
}
/**
 * Custom remove event.
 * @see {@link InputChipsEmitsOptions.remove}
 * @extends InputChipsAddEvent
 */
export interface InputChipsRemoveEvent extends InputChipsAddEvent {
}
/**
 * Custom passthrough(pt) options.
 * @see {@link InputChipsProps.pt}
 */
export interface InputChipsPassThroughOptions {
  /**
   * Used to pass attributes to the root's DOM element.
   */
  root?: InputChipsPassThroughOptionType
  /**
   * Used to pass attributes to the input's DOM element.
   */
  input?: InputChipsPassThroughOptionType
  /**
   * Used to pass attributes to the chip's DOM element.
   */
  chipItem?: InputChipsPassThroughOptionType
  /**
   * Used to pass attributes to the Chip component.
   * @see {@link ChipPassThroughOptions}
   */
  pcChip?: ChipPassThroughOptions<InputChipsSharedPassThroughMethodOptions>
  /**
   * Used to pass attributes to the chip icon's DOM element.
   */
  chipIcon?: InputChipsPassThroughOptionType
  /**
   * Used to pass attributes to the input item's DOM element.
   */
  inputItem?: InputChipsPassThroughOptionType
  /**
   * Used to pass attributes to the input item field's DOM element.
   */
  inputItemField?: InputChipsPassThroughOptionType
  /**
   * Used to manage all lifecycle hooks.
   * @see {@link BaseComponent.ComponentHooks}
   */
  hooks?: ComponentHooks
}
/**
 * Custom passthrough attributes for each DOM elements
 */
export interface InputChipsPassThroughAttributes {
  [key: string]: any
}
/**
 * Defines current inline state in InputChips component.
 */
export interface InputChipsState {
  /**
   * Current id state as a string.
   */
  id: string
  /**
   * Current input value as a string.
   */
  inputValue: string
  /**
   * Current focused state as a boolean.
   * @defaultValue false
   */
  focused: boolean
  /**
   * Current focused item index state as a number.
   */
  focusedIndex: number
}
/**
 * Defines valid properties in InputChips component.
 */
export interface InputChipsProps {
  /**
   * Value of the component.
   * @defaultValue null
   */
  modelValue?: unknown[] | null
  /**
   * Maximum number of entries allowed.
   * @defaultValue null
   */
  max?: number | undefined | null
  /**
   * Whether to add an item when the input loses focus.
   * @defaultValue false
   */
  addOnBlur?: boolean | undefined | null
  /**
   * Whether to allow duplicate values or not.
   * @defaultValue true
   */
  allowDuplicate?: boolean | undefined
  /**
   * Separator char to add an item when pressed in addition to the enter key.
   * @defaultValue null
   */
  separator?: string | undefined | null
  /**
   * Identifier of the focus input to match a label defined for the inputchips.
   * @defaultValue null
   */
  inputId?: string | undefined | null
  /**
   * Style class of the input field.
   * @defaultValue null
   */
  inputClass?: string | object | undefined | null
  /**
   * Inline style of the input field.
   * @defaultValue null
   */
  inputStyle?: object | undefined | null
  /**
   * Used to pass all properties of the HTMLInputElement to the focusable input element inside the component.
   * @defaultValue null
   */
  inputProps?: InputHTMLAttributes | undefined | null
  /**
   * Icon to display in chip remove action.
   * @defaultValue undefined
   */
  removeTokenIcon?: string | undefined
  /**
   * Icon to display in chip remove action.
   * @defaultValue undefined
   */
  chipIcon?: string | undefined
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
   * @defaultValue outlined
   */
  variant?: HintedString<'outlined' | 'filled'> | undefined | null
  /**
   * Placeholder text for the input.
   * @defaultValue null
   */
  placeholder?: string | undefined | null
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
   * It generates scoped CSS variables using design tokens for the component.
   * @defaultValue undefined
   */
  dt?: DesignToken<any>
  /**
   * Used to pass attributes to DOM elements inside the component.
   * @type {InputChipsPassThroughOptions}
   * @defaultValue undefined
   */
  pt?: PassThrough<InputChipsPassThroughOptions>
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
 * Defines valid slots in InputChips slots.
 */
export interface InputChipsSlots {
  /**
   * Custom chip template.
   * @param {object} scope - chip slot's params.
   * @param scope.value - Value of the component
   */
  chip: (scope: {
    /**
     * Value of the component
     */
    value: unknown
  }) => VNode[]
  /**
   * @deprecated since v4.0. Use 'chipicon' slot.
   * Custom chip icon template.
   * @param {object} scope - chip icon slot's params.
   * @param scope.class - Style class of the icon.
   * @param scope.index - Index of the token.
   * @param scope.removeCallback - chip icon function.
   */
  removetokenicon: (scope: {
    /**
     * Style class of the icon.
     */
    class: string
    /**
     * Index of the token.
     */
    index: number
    /**
     * chip icon function.
     * @param {Event} event - Browser event
     */
    removeCallback: (event: Event, index: number) => void
  }) => VNode[]
  /**
   * Custom chip icon template.
   * @param {object} scope - chip icon slot's params.
   * @param scope.class - Style class of the icon.
   * @param scope.index - Index of the token.
   * @param scope.removeCallback - chip icon function.
   */
  chipicon: (scope: {
    /**
     * Style class of the icon.
     */
    class: string
    /**
     * Index of the token.
     */
    index: number
    /**
     * chip icon function.
     * @param {Event} event - Browser event
     */
    removeCallback: (event: Event, index: number) => void
  }) => VNode[]
}
/**
 * Defines valid emits in InputChips component.
 */
export interface InputChipsEmitsOptions {
  /**
   * Emitted when the value changes.
   * @param {*} value - New value.
   */
  'update:modelValue': (value: unknown[]) => void
  /**
   * Callback to invoke when a chip is added.
   * @param {InputChipsAddEvent} event - Custom add event.
   */
  'add': (event: InputChipsAddEvent) => void
  /**
   * Callback to invoke when a chip is removed.
   * @param {InputChipsRemoveEvent} event - Custom remove event.
   */
  'remove': (event: InputChipsRemoveEvent) => void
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
export type InputChipsEmits = EmitFn<InputChipsEmitsOptions>

/**
 * **DiatonicVue - InputChips**
 *
 * _InputChips is used to enter multiple values on an input field._
 *
 * --- ---
 *
 * @group Component
 *
 */
declare const InputChips: DefineComponent<InputChipsProps, InputChipsSlots, InputChipsEmits>

declare module 'vue' {
  export interface GlobalComponents {
    InputChips: DefineComponent<InputChipsProps, InputChipsSlots, InputChipsEmits>
  }
}

export default InputChips
