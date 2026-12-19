/**
 *
 * Splitter is utilized to separate and resize panels.
 *
 *
 * @module splitterstyle
 *
 */
import type { BaseStyle } from '@diatonicvue/core/base/style'

export declare enum SplitterClasses {
  /**
   * Class name of the root element
   */
  root = 'p-splitter',
  /**
   * Class name of the gutter element
   */
  gutter = 'p-splitter-gutter',
  /**
   * Class name of the gutter handle element
   */
  gutterHandle = 'p-splitter-gutter-handle',
}
export interface SplitterStyle extends BaseStyle {
}
declare const splitterStyle: BaseStyle
export default splitterStyle
