/**
 *
 * Popover is a container component positioned as connected to its target.
 *
 *
 * @module popoverstyle
 *
 */
import type { BaseStyle } from '@diatonicvue/core/base/style'

export declare enum PopoverClasses {
  /**
   * Class name of the root element
   */
  root = 'p-popover',
  /**
   * Class name of the content element
   */
  content = 'p-popover-content',
}
export interface PopoverStyle extends BaseStyle {
}
declare const popoverStyle: BaseStyle
export default popoverStyle
