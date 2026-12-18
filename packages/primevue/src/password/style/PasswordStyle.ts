/**
 *
 * Password displays strength indicator for password fields.
 *
 * [Live Demo](https://www.primevue.org/password/)
 *
 * @module passwordstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/password'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum PasswordClasses {
  /**
   * Class name of the root element
   */
  root = 'p-password',
  /**
   * Class name of the pt input element
   */
  pcInput = 'p-password-input',
  /**
   * Class name of the mask icon element
   */
  maskIcon = 'p-password-mask-icon',
  /**
   * Class name of the unmask icon element
   */
  unmaskIcon = 'p-password-unmask-icon',
  /**
   * Class name of the clear icon element
   */
  clearIcon = 'p-password-clear-icon',
  /**
   * Class name of the overlay element
   */
  overlay = 'p-password-overlay',
  /**
   * Class name of the meter element
   */
  meter = 'p-password-meter',
  /**
   * Class name of the meter label element
   */
  meterLabel = 'p-password-meter-label',
  /**
   * Class name of the meter text element
   */
  meterText = 'p-password-meter-text',
}

export interface PasswordStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 9): runtime merged from PasswordStyle.js.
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
    $filled: unknown
    focused: unknown
    $fluid: unknown
    meter: {
      strength: unknown
    }
  }
}

const inlineStyles: Record<string, (params: ClassParams) => unknown> = {
  root: ({ props }) => ({
    position: props.appendTo === 'self'
      ? 'relative'
      : undefined,
  }),
}

const classes: Record<string, string | ((params: ClassParams) => unknown)> = {
  root: ({ instance }) => [
    'p-password p-component p-inputwrapper',
    {
      'p-inputwrapper-filled': instance.$filled,
      'p-inputwrapper-focus': instance.focused,
      'p-password-fluid': instance.$fluid,
    },
  ],
  pcInputText: 'p-password-input',
  maskIcon: 'p-password-toggle-mask-icon p-password-mask-icon',
  unmaskIcon: 'p-password-toggle-mask-icon p-password-unmask-icon',
  clearIcon: 'p-password-clear-icon',
  overlay: 'p-password-overlay p-component',
  content: 'p-password-content',
  meter: 'p-password-meter',
  meterLabel: ({ instance }) => `p-password-meter-label ${instance.meter
    ? `p-password-meter-${instance.meter.strength}`
    : ''}`,
  meterText: 'p-password-meter-text',
}

const passwordStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'password',
  style,
  classes,
  inlineStyles,
})

export default passwordStyle
