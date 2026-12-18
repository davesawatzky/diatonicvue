/**
 *
 * ImageCompare compares two images side by side with a slider.
 *
 * [Live Demo](https://www.primevue.org/imagecompare/)
 *
 * @module imagecomparestyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'

export declare enum ImageCompareClasses {
  /**
   * Class name of the root element
   */
  root = 'p-imagecompare',
  /**
   * Class name of the slider element
   */
  slider = 'p-imagecompare-slider',
}
export interface ImageCompareStyle extends BaseStyle {
}
declare const imageCompareStyle: BaseStyle
export default imageCompareStyle
