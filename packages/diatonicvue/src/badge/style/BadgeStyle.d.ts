/**
 *
 * Badge represents people using icons, labels and images.
 *
 *
 * @module badgestyle
 *
 */
import type { BaseStyle } from '@diatonicvue/core/base/style'

export declare enum BadgeClasses {
  /**
   * Class name of the root element
   */
  root = 'p-badge',
}
export interface BadgeStyle extends BaseStyle {
}
declare const badgeStyle: BaseStyle
export default badgeStyle
