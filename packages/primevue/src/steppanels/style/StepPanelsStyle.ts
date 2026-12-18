/**
 *
 * StepPanels
 *
 * [Live Demo](https://www.primevue.org/stepper/)
 *
 * @module steppanelsstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum StepPanelsClasses {
  /**
   * Class name of the root element
   */
  root = 'p-steppanels',
}

export interface StepPanelsStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 10): runtime merged from StepPanelsStyle.js.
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
  root: 'p-steppanels',
}

const stepPanelsStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'steppanels',
  classes,
})

export default stepPanelsStyle
