/**
 *
 * Divider is used to separate contents.
 *
 * [Live Demo](https://primevue.org/divider)
 *
 * @module dividerstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'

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
