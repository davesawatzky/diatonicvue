/**
 *
 * OrderList is used to managed the order of a collection.
 *
 *
 * @module orderliststyle
 *
 */
import type { BaseStyle } from '@diatonicvue/core/base/style'

export declare enum OrderListClasses {
  /**
   * Class name of the root element
   */
  root = 'p-orderlist',
  /**
   * Class name of the controls element
   */
  controls = 'p-orderlist-controls',
}
export interface OrderListStyle extends BaseStyle {
}
declare const orderListStyle: BaseStyle
export default orderListStyle
