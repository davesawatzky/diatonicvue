/**
 *
 * IftaLabel visually integrates a label within its form element.
 *
 * [Live Demo](https://www.primevue.org/iftalabel/)
 *
 * @module iftalabelstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/iftalabel'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum IftaLabelClasses {
  /**
   * Class name of the root element
   */
  root = 'p-iftalabel',
}

export interface IftaLabelStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 8): runtime merged from IftaLabelStyle.js.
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
  root: 'p-iftalabel',
}

const iftaLabelStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'iftalabel',
  style,
  classes,
})

export default iftaLabelStyle
