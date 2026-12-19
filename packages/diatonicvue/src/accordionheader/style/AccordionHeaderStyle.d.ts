/**
 *
 * AccordionHeader is a helper component for Accordion component.
 *
 *
 * @module accordionheaderstyle
 *
 */
import type { BaseStyle } from '@diatonicvue/core/base/style'

export declare enum AccordionHeaderClasses {
  /**
   * Class name of the root element
   */
  root = 'p-accordionheader',
  /**
   * Class name of the toggleicon element
   */
  toggleicon = 'p-accordionheader-toggle-icon',
}
export interface AccordionHeaderStyle extends BaseStyle {
}
declare const accordionHeaderStyle: BaseStyle
export default accordionHeaderStyle
