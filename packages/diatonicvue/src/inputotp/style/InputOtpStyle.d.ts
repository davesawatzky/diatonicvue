/**
 *
 * InputOtp is used to enter one time passwords.
 *
 *
 * @module inputotpstyle
 *
 */
import type { BaseStyle } from '@diatonicvue/core/base/style'

export declare enum InputOtpClasses {
  /**
   * Class name of the root element
   */
  root = 'p-inputotp',
  /**
   * Class name of the input element
   */
  pcInput = 'p-inputotp-input',
}
export interface InputOtpStyle extends BaseStyle {
}
declare const inputOtpStyle: BaseStyle
export default inputOtpStyle
