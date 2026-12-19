/**
 *
 * AccordionContent is a helper component for Accordion component.
 *
 *
 * @module accordioncontentstyle
 *
 */
import type { BaseStyle } from '@diatonicvue/core/base/style'

export declare enum AccordionContentClasses {
  /**
   * Class name of the root element
   */
  root = 'p-accordioncontent',
  /**
   * Class name of the content element
   */
  content = 'p-accordioncontent-content',
}
export interface AccordionContentStyle extends BaseStyle {
}
declare const accordionContentStyle: BaseStyle
export default accordionContentStyle
