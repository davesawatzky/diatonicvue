/**
 *
 * ToggleButton is used to select a boolean value using a button.
 *
 *
 * @module togglebuttonstyle
 *
 */
import type { BaseStyle } from '@diatonicvue/core/base/style'

export declare enum ToggleButtonClasses {
  /**
   * Class name of the root element
   */
  root = 'p-togglebutton',
  /**
   * Class name of the icon element
   */
  icon = 'p-togglebutton-icon',
  /**
   * Class name of the label element
   */
  label = 'p-togglebutton-label',
}
export interface ToggleButtonStyle extends BaseStyle {
}
declare const toggleButtonStyle: BaseStyle
export default toggleButtonStyle
