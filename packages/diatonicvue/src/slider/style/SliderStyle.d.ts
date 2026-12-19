/**
 *
 * Slider is a component to provide input with a drag handle.
 *
 *
 * @module sliderstyle
 *
 */
import type { BaseStyle } from '@diatonicvue/core/base/style'

export declare enum SliderClasses {
  /**
   * Class name of the root element
   */
  root = 'p-slider',
  /**
   * Class name of the range element
   */
  range = 'p-slider-range',
  /**
   * Class name of the handle element
   */
  handle = 'p-slider-handle',
}
export interface SliderStyle extends BaseStyle {
}
declare const sliderStyle: BaseStyle
export default sliderStyle
