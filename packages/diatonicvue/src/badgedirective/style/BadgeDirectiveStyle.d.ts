/**
 *
 * Badge directive is a small status indicator for another element.
 *
 *
 * @module badgedirectivestyle
 *
 */
import type { BaseStyle } from '@diatonicvue/core/base/style'

export declare enum BadgeDirectiveClasses {
  root = 'p-badge',
}
export interface BadgeDirectiveStyle extends BaseStyle {
}
declare const badgeDirectiveStyle: BaseStyle
export default badgeDirectiveStyle
