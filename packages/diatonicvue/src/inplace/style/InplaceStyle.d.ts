/**
 *
 * Inplace provides an easy to do editing and display at the same time where clicking the output displays the actual content.
 *
 *
 * @module inplacestyle
 *
 */
import type { BaseStyle } from '@diatonicvue/core/base/style'

export declare enum InplaceClasses {
  /**
   * Class name of the root element
   */
  root = 'p-inplace',
  /**
   * Class name of the display element
   */
  display = 'p-inplace-display',
  /**
   * Class name of the content element
   */
  content = 'p-inplace-content',
}
export interface InplaceStyle extends BaseStyle {
}
declare const inplaceStyle: BaseStyle
export default inplaceStyle
