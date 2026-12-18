/**
 *
 * InputIcon displays an icon.
 *
 * [Live Demo](https://www.primevue.org/inputgroup/)
 *
 * @module inputiconstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum InputIconClasses {
  /**
   * Class name of the root element
   */
  root = 'p-inputicon',
}

export interface InputIconStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 8): runtime merged from InputIconStyle.js.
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
  root: 'p-inputicon',
}

const inputIconStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'inputicon',
  classes,
})

export default inputIconStyle
