/**
 *
 * Ripple directive adds ripple effect to the host element.
 *
 *
 * @module ripplestyle
 *
 */
import type { BaseStyle } from '@diatonicvue/core/base/style'

export declare enum RippleClasses {
  /**
   * Class name of the root element
   */
  root = 'p-ink',
}
export interface RippleStyle extends BaseStyle {
}
declare const rippleStyle: BaseStyle
export default rippleStyle
