/**
 *
 * ProgressSpinner is a process status indicator.
 *
 *
 * @module progressspinnerstyle
 *
 */
import type { BaseStyle } from '@diatonicvue/core/base/style'

export declare enum ProgressSpinnerClasses {
  /**
   * Class name of the root element
   */
  root = 'p-progressspinner',
  /**
   * Class name of the spin element
   */
  spin = 'p-progressspinner-spin',
  /**
   * Class name of the circle element
   */
  circle = 'p-progressspinner-circle',
}
export interface ProgressSpinnerStyle extends BaseStyle {
}
declare const progressSpinnerStyle: BaseStyle
export default progressSpinnerStyle
