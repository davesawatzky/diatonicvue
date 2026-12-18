/**
 *
 * Tag component is used to categorize content.
 *
 * [Live Demo](https://www.primevue.org/tag)
 *
 * @module tagstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'

export declare enum TagClasses {
  /**
   * Class name of the root element
   */
  root = 'p-tag',
  /**
   * Class name of the icon element
   */
  icon = 'p-tag-icon',
  /**
   * Class name of the label element
   */
  label = 'p-tag-label',
}
export interface TagStyle extends BaseStyle {
}
declare const tagStyle: BaseStyle
export default tagStyle
