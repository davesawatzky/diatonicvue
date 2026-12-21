/**
 *
 * InputOtp is used to enter one time passwords.
 *
 *
 * @module inputotpstyle
 *
 */
import type { BaseStyle } from '@diatonicvue/core/base/style'
import BaseStyleRuntime from '@diatonicvue/core/base/style'
import { style } from 'diatonicuix/styles/inputotp'

export enum InputOtpClasses {
  /**
   * Class name of the root element
   */
  root = 'p-inputotp',
  /**
   * Class name of the input element
   */
  pcInput = 'p-inputotp-input',
}

export interface InputOtpStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 8): runtime merged from InputOtpStyle.js.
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

const classes = {
  root: 'p-inputotp p-component',
  pcInputText: 'p-inputotp-input',
}

const inputOtpStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'inputotp',
  style,
  classes,
})

export default inputOtpStyle
