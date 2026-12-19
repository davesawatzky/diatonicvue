/**
 *
 * ColorPicker is an input component to select a color.
 *
 *
 * @module colorpicker
 *
 */
import type { DefineComponent, DesignToken, EmitFn, HintedString, PassThrough } from '@diatonicvue/core'
import type { ComponentHooks } from '@diatonicvue/core/basecomponent'
import type { PassThroughOptions } from 'diatonicvue/passthrough'
import type { TransitionProps } from 'vue'

export type ColorPickerPassThroughOptionType = ColorPickerPassThroughAttributes | ((options: ColorPickerPassThroughMethodOptions) => ColorPickerPassThroughAttributes | string) | string | null | undefined
export type ColorPickerPassThroughTransitionType = TransitionProps | ((options: ColorPickerPassThroughMethodOptions) => TransitionProps) | undefined
/**
 * Custom passthrough(pt) option method.
 */
export interface ColorPickerPassThroughMethodOptions {
  /**
   * Defines instance.
   */
  instance: any
  /**
   * Defines valid properties.
   */
  props: ColorPickerProps
  /**
   * Defines current inline state.
   */
  state: ColorPickerState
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
 * Custom change event.
 * @see {@link ColorPickerEmitsOptions.change}
 */
export interface ColorPickerChangeEvent {
  /**
   * Browser event
   */
  event: Event
  /**
   * Selected color value.
   */
  value: string | {
    h: number
    s: number
    b: number
  } | {
    r: number
    g: number
    b: number
  }
}
/**
 * Custom passthrough(pt) options.
 * @see {@link ColorPickerProps.pt}
 */
export interface ColorPickerPassThroughOptions {
  /**
   * Used to pass attributes to the root's DOM element.
   */
  root?: ColorPickerPassThroughOptionType
  /**
   * Used to pass attributes to the preview's DOM element.
   */
  preview?: ColorPickerPassThroughOptionType
  /**
   * Used to pass attributes to the panel's DOM element.
   */
  overlay?: ColorPickerPassThroughOptionType
  /**
   * Used to pass attributes to the content's DOM element.
   */
  content?: ColorPickerPassThroughOptionType
  /**
   * Used to pass attributes to the color selector's DOM element.
   */
  colorSelector?: ColorPickerPassThroughOptionType
  /**
   * Used to pass attributes to the color background's DOM element.
   */
  colorBackground?: ColorPickerPassThroughOptionType
  /**
   * Used to pass attributes to the color handler's DOM element.
   */
  colorHandle?: ColorPickerPassThroughOptionType
  /**
   * Used to pass attributes to the hue's DOM element.
   */
  hue?: ColorPickerPassThroughOptionType
  /**
   * Used to pass attributes to the hue handler's DOM element.
   */
  hueHandle: ColorPickerPassThroughOptionType
  /**
   * Used to manage all lifecycle hooks.
   * @see {@link BaseComponent.ComponentHooks}
   */
  hooks?: ComponentHooks
  /**
   * Used to control Vue Transition API.
   */
  transition?: ColorPickerPassThroughTransitionType
}
/**
 * Custom passthrough attributes for each DOM elements
 */
export interface ColorPickerPassThroughAttributes {
  [key: string]: any
}
/**
 * Defines current inline state in ColorPicker component.
 */
export interface ColorPickerState {
  /**
   * Current overlay visible state as a boolean.
   * @defaultValue false
   */
  overlayVisible: boolean
}
/**
 * Defines valid properties in ColorPicker component.
 */
export interface ColorPickerProps {
  /**
   * Value of the component.
   * @defaultValue undefined
   */
  modelValue?: string | {
    h: number
    s: number
    b: number
  } | {
    r: number
    g: number
    b: number
  } | null
  /**
   * Initial color to display when value is not defined.
   * @defaultValue ff0000
   */
  defaultColor?: string
  /**
   * The default value for the input when not controlled by `modelValue`.
   * @defaultValue undefined
   */
  defaultValue?: string | {
    h: number
    s: number
    b: number
  } | {
    r: number
    g: number
    b: number
  } | null
  /**
   * The name attribute for the element, typically used in form submissions.
   * @defaultValue undefined
   */
  name?: string | undefined
  /**
   * Whether to display as an overlay or not.
   * @defaultValue false
   */
  inline?: boolean | undefined
  /**
   * Format to use in value binding, supported formats are 'hex', 'rgb' and 'hsb'.
   * @defaultValue hex
   */
  format?: HintedString<'hex' | 'rgb' | 'hsb'> | undefined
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
   * Index of the element in tabbing order.
   * @defaultValue null
   */
  tabindex?: string | undefined | null
  /**
   * Whether to automatically manage layering.
   * @defaultValue true
   */
  autoZIndex?: boolean | undefined
  /**
   * Base zIndex value to use in layering.
   * @defaultValue 0
   */
  baseZIndex?: number | undefined
  /**
   * Identifier of the focus input to match a label defined for the dropdown.
   * @defaultValue null
   */
  inputId?: string | undefined | null
  /**
   * Style class of the overlay panel.
   * @deprecated since v4.0. Use 'overlayClass' prop instead.
   * @defaultValue undefined
   */
  panelClass?: string | object | undefined | null
  /**
   * Style class of the overlay panel.
   * @defaultValue undefined
   */
  overlayClass?: string | object | undefined | null
  /**
   * A valid query selector or an HTMLElement to specify where the overlay gets attached. Special keywords are 'body' for document body and 'self' for the element itself.
   * @defaultValue body
   */
  appendTo?: HintedString<'body' | 'self'> | undefined | HTMLElement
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
   * @type {ColorPickerPassThroughOptions}
   * @defaultValue undefined
   */
  pt?: PassThrough<ColorPickerPassThroughOptions>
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
export interface ColorPickerSlots {
}
/**
 * Defines valid emits in ColorPicker component.
 */
export interface ColorPickerEmitsOptions {
  /**
   * Emitted when the value changes.
   * @param {*} value - New value.
   */
  'update:modelValue': (value: string | {
    h: number
    s: number
    b: number
  } | {
    r: number
    g: number
    b: number
  }) => void
  /**
   * Emitted when the value changes in uncontrolled mode.
   * @param {*} value - New value.
   */
  'value-change': (value: string | {
    h: number
    s: number
    b: number
  } | {
    r: number
    g: number
    b: number
  }) => void
  /**
   * Callback to invoke when a color is selected.
   * @param {ColorPickerChangeEvent} event - Custom add event.
   */
  'change': (event: ColorPickerChangeEvent) => void
  /**
   * Callback to invoke when input is cleared by the user.
   */
  'show': () => void
  /**
   * Callback to invoke when input is cleared by the user.
   */
  'hide': () => void
}
export type ColorPickerEmits = EmitFn<ColorPickerEmitsOptions>

/**
 * **DiatonicVue - ColorPicker**
 *
 * _ColorPicker is an input component to select a color._
 *
 * --- ---
 *
 * @group Component
 *
 */
declare const ColorPicker: DefineComponent<ColorPickerProps, ColorPickerSlots, ColorPickerEmits>

declare module 'vue' {
  export interface GlobalComponents {
    ColorPicker: DefineComponent<ColorPickerProps, ColorPickerSlots, ColorPickerEmits>
  }
}

export default ColorPicker
