/**
 *
 * InputNumber is an input component to provide numerical input.
 *
 * [Live Demo](https://www.primevue.org/inputnumber/)
 *
 * @module inputnumberstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/inputnumber'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum InputNumberClasses {
  /**
   * Class name of the root element
   */
  root = 'p-inputnumber',
  /**
   * Class name of the input element
   */
  pcInput = 'p-inputnumber-input',
  /**
   * Class name of the button group element
   */
  buttonGroup = 'p-inputnumber-button-group',
  /**
   * Class name of the increment button element
   */
  incrementButton = 'p-inputnumber-increment-button',
  /**
   * Class name of the decrement button element
   */
  decrementButton = 'p-inputnumber-decrement-button',
}

export interface InputNumberStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 8): runtime merged from InputNumberStyle.js.
 * AD-7: zero runtime delta — every annotation/assertion is compile-time
 * only; the transpile diff is the documented style-module classes (the
 * checked-in d.ts always declared the classes enum, the runtime now
 * provides it; the const-ified default export; the BaseStyle import
 * rename — the verbatim types block binds the name `BaseStyle` to the
 * interface from the same module). The local `ClassParams` interface
 * gives the class-map callbacks a permissive view of the style-pipeline
 * params bag (house pattern: `Record<string, unknown>`); it is not
 * referenced by the public surface and does not emit.
 * ------------------------------------------------------------------ */

interface ClassParams {
  props: Record<string, unknown>
  instance: {
    $invalid: unknown
    $filled: unknown
    $fluid: unknown
    focused: unknown
    maxBoundry: (...args: unknown[]) => unknown
    minBoundry: (...args: unknown[]) => unknown
  }
}

const classes: Record<string, string | ((params: ClassParams) => unknown)> = {
  root: ({ instance, props }) => [
    'p-inputnumber p-component p-inputwrapper',
    {
      'p-invalid': instance.$invalid,
      'p-inputwrapper-filled': instance.$filled || props.allowEmpty === false,
      'p-inputwrapper-focus': instance.focused,
      'p-inputnumber-stacked': props.showButtons && props.buttonLayout === 'stacked',
      'p-inputnumber-horizontal': props.showButtons && props.buttonLayout === 'horizontal',
      'p-inputnumber-vertical': props.showButtons && props.buttonLayout === 'vertical',
      'p-inputnumber-fluid': instance.$fluid,
    },
  ],
  pcInputText: 'p-inputnumber-input',
  clearIcon: 'p-inputnumber-clear-icon',
  buttonGroup: 'p-inputnumber-button-group',
  incrementButton: ({ instance, props }) => [
    'p-inputnumber-button p-inputnumber-increment-button',
    {
      'p-disabled': props.showButtons && props.max !== null && instance.maxBoundry(),
    },
  ],
  decrementButton: ({ instance, props }) => [
    'p-inputnumber-button p-inputnumber-decrement-button',
    {
      'p-disabled': props.showButtons && props.min !== null && instance.minBoundry(),
    },
  ],
}

const inputNumberStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'inputnumber',
  style,
  classes,
})

export default inputNumberStyle
