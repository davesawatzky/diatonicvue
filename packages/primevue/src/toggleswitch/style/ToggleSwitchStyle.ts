/**
 *
 * ToggleSwitch is used to select a boolean value.
 *
 * [Live Demo](https://www.primevue.org/toggleswitch/)
 *
 * @module toggleswitchstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/toggleswitch'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum ToggleSwitchClasses {
  /**
   * Class name of the root element
   */
  root = 'p-toggleswitch',
  /**
   * Class name of the input element
   */
  input = 'p-toggleswitch-input',
  /**
   * Class name of the slider element
   */
  slider = 'p-toggleswitch-slider',
  /**
   * Class name of the handle element
   */
  handle = 'p-toggleswitch-handle',
}

export interface ToggleSwitchStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 10): runtime merged from ToggleSwitchStyle.js.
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
    $invalid: unknown
  }
}

const inlineStyles = {
  root: { position: 'relative' },
}

const classes: Record<string, string | ((params: ClassParams) => unknown)> = {
  root: ({ instance, props }) => [
    'p-toggleswitch p-component',
    {
      'p-toggleswitch-checked': instance.checked,
      'p-disabled': props.disabled,
      'p-invalid': instance.$invalid,
    },
  ],
  input: 'p-toggleswitch-input',
  slider: 'p-toggleswitch-slider',
  handle: 'p-toggleswitch-handle',
}

const toggleSwitchStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'toggleswitch',
  style,
  classes,
  inlineStyles,
})

export default toggleSwitchStyle
