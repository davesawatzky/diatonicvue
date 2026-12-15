/**
 *
 * Focus Trap keeps focus within a certain DOM element while tabbing.
 *
 * [Live Demo](https://primevue.org/focustrap)
 *
 * @module focustrap
 *
 */
import type { DesignToken, PassThrough } from '@primevue/core'
import type { DirectiveHooks } from '@primevue/core/basedirective'
import type { PassThroughOptions } from 'primevue/passthrough'
import type { DirectiveBinding, ObjectDirective } from 'vue'

export type FocusTrapDirectivePassThroughOptionType = FocusTrapDirectivePassThroughAttributes | null | undefined
/**
 * Defines options of FocusTrap.
 */
export interface FocusTrapOptions {
  /**
   * When present, it specifies that the directive should be disabled.
   * @defaultValue false
   */
  disabled?: boolean | undefined
  /**
   * When disabled, focustrap will not focus by default.
   * @defaultValue false
   */
  autoFocus?: boolean | undefined
  /**
   * Used to specify a custom selector for the element to focus on mount.
   * @defaultValue ''
   */
  autoFocusSelector?: string | undefined
  /**
   * Used to specify the selector for the first focusable element.
   * @defaultValue ''
   */
  firstFocusableSelector?: string | undefined
  /**
   * Used to specify the selector for the last focusable element.
   * @defaultValue ''
   */
  lastFocusableSelector?: string | undefined
  /**
   * Tab index of the hidden focusable elements.
   * @defaultValue 0
   */
  tabIndex?: number | undefined
  /**
   * Callback invoked when focus enters the trapped element.
   */
  onFocusIn?: ((event: FocusEvent) => void) | undefined
  /**
   * Callback invoked when focus leaves the trapped element.
   */
  onFocusOut?: ((event: FocusEvent) => void) | undefined
  /**
   * It generates scoped CSS variables using design tokens for the component.
   */
  dt?: DesignToken<any>
  /**
   * Used to pass attributes to DOM elements inside the component.
   * @type {FocusTrapDirectivePassThroughOptions}
   */
  pt?: PassThrough<FocusTrapDirectivePassThroughOptions>
  /**
   * Used to configure passthrough(pt) options of the component.
   * @type {PassThroughOptions}
   */
  ptOptions?: PassThroughOptions
}
/**
 * Custom passthrough(pt) options.
 * @see {@link FocusTrapOptions.pt}
 */
export interface FocusTrapDirectivePassThroughOptions {
  /**
   * Used to pass attributes to the root's DOM element.
   */
  root?: FocusTrapDirectivePassThroughOptionType
  /**
   * Used to pass attributes to the first focusable element's DOM element.
   */
  firstFocusableElement?: FocusTrapDirectivePassThroughOptionType
  /**
   * Used to pass attributes to the last focusable element's DOM element.
   */
  lastFocusableElement?: FocusTrapDirectivePassThroughOptionType
  /**
   * Used to manage all lifecycle hooks.
   * @see {@link BaseDirective.DirectiveHooks}
   */
  hooks?: DirectiveHooks
}
/**
 * Custom passthrough attributes for each DOM elements
 */
export interface FocusTrapDirectivePassThroughAttributes {
  [key: string]: any
}
/**
 * Binding of FocusTrap directive.
 */
export interface FocusTrapDirectiveBinding extends Omit<DirectiveBinding, 'modifiers' | 'value'> {
  /**
   * Value of the FocusTrap.
   */
  value?: FocusTrapOptions | undefined
}

/**
 * **PrimeVue - FocusTrap**
 *
 * _Focus Trap keeps focus within a certain DOM element while tabbing._
 *
 * [Live Demo](https://primevue.org/focustrap/)
 * --- ---
 * ![PrimeVue](https://primefaces.org/cdn/primevue/images/logo-100.png)
 *
 */
declare const FocusTrap: ObjectDirective

export default FocusTrap
