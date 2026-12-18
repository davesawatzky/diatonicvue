/**
 *
 * OrderList is used to managed the order of a collection.
 *
 * [Live Demo](https://primevue.org/orderlist)
 *
 * @module orderliststyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/orderlist'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum OrderListClasses {
  /**
   * Class name of the root element
   */
  root = 'p-orderlist',
  /**
   * Class name of the controls element
   */
  controls = 'p-orderlist-controls',
}

export interface OrderListStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 9): runtime merged from OrderListStyle.js.
 * AD-7: zero runtime delta — every annotation/assertion is compile-time
 * only; the transpile diff is the documented style-module classes (the
 * checked-in d.ts always declared the classes enum, the runtime now
 * provides it; the const-ified default export; the BaseStyle import
 * rename — the verbatim types block binds the name `BaseStyle` to the
 * interface from the same module). The local `ClassParams` interface
 * gives the class-map callbacks a permissive view of the style-pipeline
 * params bag (house pattern: `Record<string, unknown>`); it is not
 * referenced by the public surface and does not emit.
 * ------------------------------------------------------------------ */

const classes = {
  root: 'p-orderlist p-component',
  controls: 'p-orderlist-controls',
}

const orderListStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'orderlist',
  style,
  classes,
})

export default orderListStyle
