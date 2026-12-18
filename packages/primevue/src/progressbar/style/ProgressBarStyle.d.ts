/**
 *
 * ProgressBar is a process status indicator.
 *
 * [Live Demo](https://www.primevue.org/progressbar)
 *
 * @module progressbarstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'

export declare enum ProgressBarClasses {
  /**
   * Class name of the root element
   */
  root = 'p-progressbar',
  /**
   * Class name of the value element
   */
  value = 'p-progressbar-value',
  /**
   * Class name of the label element
   */
  label = 'p-progressbar-label',
}
export interface ProgressBarStyle extends BaseStyle {
}
declare const progressBarStyle: BaseStyle
export default progressBarStyle
