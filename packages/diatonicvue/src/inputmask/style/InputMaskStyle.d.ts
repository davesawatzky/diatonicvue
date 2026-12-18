/**
 *
 * InputMask component is used to enter input in a certain format such as numeric, date, currency, email and phone.
 *
 *
 * @module inputmaskstyle
 *
 */
import type { BaseStyle } from '@diatonicvue/core/base/style'

export declare enum InputMaskClasses {
  /**
   * Class name of the root element
   */
  root = 'p-inputmask',
}
export interface InputMaskStyle extends BaseStyle {
}
declare const inputMaskStyle: BaseStyle
export default inputMaskStyle
