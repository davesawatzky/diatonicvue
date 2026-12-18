/**
 *
 * Checkbox is an extension to standard checkbox element with theming.
 *
 * [Live Demo](https://www.primevue.org/checkbox/)
 *
 * @module checkboxstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/checkbox'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum CheckboxClasses {
  /**
   * Class name of the root element
   */
  root = 'p-checkbox',
  /**
   * Class name of the box element
   */
  box = 'p-checkbox-box',
  /**
   * Class name of the input element
   */
  input = 'p-checkbox-input',
  /**
   * Class name of the icon element
   */
  icon = 'p-checkbox-icon',
}

export interface CheckboxStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 7): runtime merged from CheckboxStyle.js.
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
    $pcCheckboxGroup?: { $invalid: unknown }
    $invalid: unknown
    $variant: unknown
  }
}

const classes: Record<string, string | ((params: ClassParams) => unknown)> = {
  root: ({ instance, props }) => [
    'p-checkbox p-component',
    {
      'p-checkbox-checked': instance.checked,
      'p-disabled': props.disabled,
      'p-invalid': instance.$pcCheckboxGroup ? instance.$pcCheckboxGroup.$invalid : instance.$invalid,
      'p-variant-filled': instance.$variant === 'filled',
      'p-checkbox-sm p-inputfield-sm': props.size === 'small',
      'p-checkbox-lg p-inputfield-lg': props.size === 'large',
    },
  ],
  box: 'p-checkbox-box',
  input: 'p-checkbox-input',
  icon: 'p-checkbox-icon',
}

const checkboxStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'checkbox',
  style,
  classes,
})

export default checkboxStyle
