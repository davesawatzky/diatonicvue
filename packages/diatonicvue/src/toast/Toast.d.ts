/**
 *
 * Toast is used to display messages in an overlay.
 *
 *
 * @module toast
 *
 */
import type { DefineComponent, DesignToken, EmitFn, HintedString, PassThrough } from '@diatonicvue/core'
import type { ComponentHooks } from '@diatonicvue/core/basecomponent'
import type { PassThroughOptions } from 'diatonicvue/passthrough'
import type { ButtonHTMLAttributes, TransitionProps, VNode } from 'vue'

export type ToastPassThroughOptionType = ToastPassThroughAttributes | ((options: ToastPassThroughMethodOptions) => ToastPassThroughAttributes | string) | string | null | undefined
export type ToastPassThroughTransitionType = TransitionProps | ((options: ToastPassThroughMethodOptions) => TransitionProps) | undefined
/**
 * Custom passthrough(pt) option method.
 */
export interface ToastPassThroughMethodOptions {
  /**
   * Defines instance.
   */
  instance: any
  /**
   * Defines valid properties.
   */
  props: ToastProps
  /**
   * Defines current inline state.
   */
  state: ToastState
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
 * @see {@link ToastProps.pt}
 */
export interface ToastPassThroughOptions {
  /**
   * Used to pass attributes to the root's DOM element.
   */
  root?: ToastPassThroughOptionType
  /**
   * Used to pass attributes to the message's DOM element.
   */
  message?: ToastPassThroughOptionType
  /**
   * Used to pass attributes to the message content's DOM element.
   */
  messageContent?: ToastPassThroughOptionType
  /**
   * Used to pass attributes to the message icon's DOM element.
   */
  messageIcon?: ToastPassThroughOptionType
  /**
   * Used to pass attributes to the message text's DOM element.
   */
  messageText?: ToastPassThroughOptionType
  /**
   * Used to pass attributes to the summary's DOM element.
   */
  summary?: ToastPassThroughOptionType
  /**
   * Used to pass attributes to the detail's DOM element.
   */
  detail?: ToastPassThroughOptionType
  /**
   * Used to pass attributes to the button container's DOM element.
   */
  buttonContainer?: ToastPassThroughOptionType
  /**
   * Used to pass attributes to the button's DOM element.
   */
  closeButton?: ToastPassThroughOptionType
  /**
   * Used to pass attributes to the button icon's DOM element.
   */
  closeIcon?: ToastPassThroughOptionType
  /**
   * Used to manage all lifecycle hooks.
   * @see {@link BaseComponent.ComponentHooks}
   */
  hooks?: ComponentHooks
  /**
   * Used to control Vue Transition API.
   */
  transition?: ToastPassThroughTransitionType
}
/**
 * Custom passthrough attributes for each DOM elements
 */
export interface ToastPassThroughAttributes {
  [key: string]: any
}
/**
 * Defines message options in Toast component.
 */
export interface ToastMessageOptions {
  /**
   * Severity level of the message.
   * @defaultValue info
   */
  severity?: HintedString<'success' | 'info' | 'warn' | 'error' | 'secondary' | 'contrast'> | undefined
  /**
   * Summary content of the message.
   */
  summary?: string | undefined
  /**
   * Detail content of the message.
   */
  detail?: any | undefined
  /**
   * Whether the message can be closed manually using the close icon.
   * @defaultValue true
   */
  closable?: boolean | undefined
  /**
   * Delay in milliseconds to close the message automatically.
   */
  life?: number | undefined
  /**
   * Key of the Toast to display the message.
   */
  group?: string | undefined
  /**
   * Style class of the message.
   */
  styleClass?: any
  /**
   * Style class of the content.
   */
  contentStyleClass?: any
}
/**
 * Defines breakpoints type in Toast component.
 */
export interface ToastBreakpointsType {
  /**
   * Breakpoint for responsive mode.
   *
   * Example:
   *
   * <Toast :breakpoints="{'960px': { width: '75vw', ... }" ... />
   *
   */
  [key: string]: any
}
/**
 * Defines current inline state in Toast component.
 */
export interface ToastState {
  /**
   * Current messages.
   */
  messages: ToastMessageOptions[]
}
/**
 * Defines valid properties in Toast component.
 */
export interface ToastProps {
  /**
   * Unique identifier of a message group.
   * @defaultValue null
   */
  group?: string | undefined | null
  /**
   * Position of the toast in viewport.
   * @defaultValue top-right
   */
  position?: 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right' | 'center' | undefined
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
   * Object literal to define styles per screen size.
   * @see ToastBreakpointsType
   * @defaultValue null
   */
  breakpoints?: ToastBreakpointsType | null
  /**
   * Icon to display in the toast close button.
   * @defaultValue undefined
   */
  closeIcon?: string | undefined
  /**
   * Icon to display in the toast with info severity.
   * @defaultValue undefined
   */
  infoIcon?: string | undefined
  /**
   * Icon to display in the toast with warn severity.
   * @defaultValue undefined
   */
  warnIcon?: string | undefined
  /**
   * Icon to display in the toast with error severity.
   * @defaultValue undefined
   */
  errorIcon?: string | undefined
  /**
   * Icon to display in the toast with success severity.
   * @defaultValue undefined
   */
  successIcon?: string | undefined
  /**
   * Used to pass all properties of the HTMLButtonElement to the close button.
   * @defaultValue null
   */
  closeButtonProps?: ButtonHTMLAttributes | undefined | null
  /**
   * Used to access message options.
   * @type {ToastMessageOptions}
   */
  message?: ToastMessageOptions
  /**
   * Used to specify a callback function to be run when the mouseenter event is fired on the message component.
   * @defaultValue undefined
   */
  onMouseEnter?: Function | undefined
  /**
   * Used to specify a callback function to be run when the mouseleave event is fired on the message component.
   * @defaultValue undefined
   */
  onMouseLeave?: Function | undefined
  /**
   * Used to specify a callback function to be run when the click event is fired on the message component.
   * @defaultValue undefined
   */
  onClick?: Function | undefined
  /**
   * It generates scoped CSS variables using design tokens for the component.
   * @defaultValue undefined
   */
  dt?: DesignToken<any>
  /**
   * Used to pass attributes to DOM elements inside the component.
   * @type {ToastPassThroughOptions}
   * @defaultValue undefined
   */
  pt?: PassThrough<ToastPassThroughOptions>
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
 * Defines valid slot in Toast component.
 */
export interface ToastSlots {
  /**
   * Custom message template.
   * @param {object} scope - message slot's params.
   * @param scope.message - Message of the component
   */
  message: (scope: {
    /**
     * Message of the component
     */
    message: ToastMessageOptions
  }) => VNode[]
  /**
   * @deprecated since v4.0. Use 'messageicon' slot instead.
   * Custom message icon template.
   * @param {object} scope - message icon slot's params.
   * @param scope.class - Style class of the message icon
   */
  icon: (scope: {
    /**
     * Style class of the message icon
     */
    class: string
  }) => VNode[]
  /**
   * Custom message icon template.
   * @param {object} scope - message icon slot's params.
   * @param scope.class - Style class of the icon
   */
  messageicon: (scope: {
    /**
     * Style class of the icon
     */
    class: string
  }) => VNode[]
  /**
   * Custom close icon template.
   * @param {object} scope - close icon slot's params.
   * @param scope.class - Style class of the close icon
   */
  closeicon: (scope: {
    /**
     * Style class of the close icon
     */
    class: string
  }) => VNode[]
  /**
   * Custom container slot.
   * @param {object} scope - container slot's params.
   * @param scope.message - Message of the component
   * @param scope.closeCallback - Close sidebar function.
   */
  container: (scope: {
    /**
     * Message of the component
     */
    message: ToastMessageOptions
    /**
     * Close sidebar function.
     */
    closeCallback: () => void
  }) => VNode[]
}
/**
 * Custom toast event.
 * @see {@link ToastEmitsOptions['close']}
 * @see {@link ToastEmitsOptions['life-end']}
 */
export interface ToastEvent {
  /**
   * Toast message.
   */
  message: ToastMessageOptions
}
/**
 * Defines valid emits in Toast component.
 */
export interface ToastEmitsOptions {
  /**
   * Callback to invoke when the toast is closed.
   * @param {ToastEvent} event - Toast close event.
   */
  'close': (event: ToastEvent) => void
  /**
   * Callback to invoke when the toast's timeout is over.
   * @param {ToastEvent} event - Toast life end event.
   */
  'life-end': (event: ToastEvent) => void
}
export type ToastEmits = EmitFn<ToastEmitsOptions>

/**
 * **DiatonicVue - Toast**
 *
 * _Toast is used to display messages in an overlay._
 *
 * --- ---
 *
 * @group Component
 *
 */
declare const Toast: DefineComponent<ToastProps, ToastSlots, ToastEmits>

declare module 'vue' {
  export interface GlobalComponents {
    Toast: DefineComponent<ToastProps, ToastSlots, ToastEmits>
  }
}

export default Toast
