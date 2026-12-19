/**
 *
 * Fluid is a layout component to make descendant components span full width of their container.
 *
 *
 * @module fluidstyle
 *
 */
import type { BaseStyle } from '@diatonicvue/core/base/style'

export declare enum FluidClasses {
  /**
   * Class name of the root element
   */
  root = 'p-fluid',
}
export interface FluidStyle extends BaseStyle {
}
declare const fluidStyle: BaseStyle
export default fluidStyle
