/**
 *
 * Divider is used to separate contents.
 *
 *
 * @module dividerstyle
 *
 */
import type { BaseStyle } from '@diatonicvue/core/base/style'

export declare enum DividerClasses {
  /**
   * Class name of the root element
   */
  root = 'p-divider',
  /**
   * Class name of the content element
   */
  content = 'p-divider-content',
}
export interface DividerStyle extends BaseStyle {
}
declare const dividerStyle: BaseStyle
export default dividerStyle
