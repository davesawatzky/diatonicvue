/**
 *
 * RadioButton is an extension to standard radio button element with theming.
 *
 * [Live Demo](https://www.primevue.org/radiobutton/)
 *
 * @module radiobuttonstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/radiobutton'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum RadioButtonClasses {
  /**
   * Class name of the root element
   */
  root = 'p-radiobutton',
  /**
   * Class name of the box element
   */
  box = 'p-radiobutton-box',
  /**
   * Class name of the input element
   */
  input = 'p-radiobutton-input',
  /**
   * Class name of the icon element
   */
  icon = 'p-radiobutton-icon',
}

export interface RadioButtonStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 9): runtime merged from RadioButtonStyle.js.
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
    checked: unknown
    $pcRadioButtonGroup?: {
      $invalid: unknown
    }
    $invalid: unknown
    $variant: unknown
  }
}

const classes: Record<string, string | ((params: ClassParams) => unknown)> = {
  root: ({ instance, props }) => [
    'p-radiobutton p-component',
    {
      'p-radiobutton-checked': instance.checked,
      'p-disabled': props.disabled,
      'p-invalid': instance.$pcRadioButtonGroup ? instance.$pcRadioButtonGroup.$invalid : instance.$invalid,
      'p-variant-filled': instance.$variant === 'filled',
      'p-radiobutton-sm p-inputfield-sm': props.size === 'small',
      'p-radiobutton-lg p-inputfield-lg': props.size === 'large',
    },
  ],
  box: 'p-radiobutton-box',
  input: 'p-radiobutton-input',
  icon: 'p-radiobutton-icon',
}

const radioButtonStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'radiobutton',
  style,
  classes,
})

export default radioButtonStyle
