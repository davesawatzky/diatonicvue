/**
 *
 * ProgressSpinner is a process status indicator.
 *
 * [Live Demo](https://www.primevue.org/progressspinner)
 *
 * @module progressspinnerstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/progressspinner'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum ProgressSpinnerClasses {
  /**
   * Class name of the root element
   */
  root = 'p-progressspinner',
  /**
   * Class name of the spin element
   */
  spin = 'p-progressspinner-spin',
  /**
   * Class name of the circle element
   */
  circle = 'p-progressspinner-circle',
}

export interface ProgressSpinnerStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 9): runtime merged from ProgressSpinnerStyle.js.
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
  root: 'p-progressspinner',
  spin: 'p-progressspinner-spin',
  circle: 'p-progressspinner-circle',
}

const progressSpinnerStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'progressspinner',
  style,
  classes,
})

export default progressSpinnerStyle
