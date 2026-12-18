/**
 *
 * Stepper is a component that streamlines a wizard-like workflow, organizing content into coherent steps and visually guiding users through a numbered progression in a multi-step process.
 *
 * [Live Demo](https://www.primevue.org/stepper/)
 *
 * @module stepperstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/stepper'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum StepperClasses {
  /**
   * Class name of the root element
   */
  root = 'p-stepper',
  /**
   * Class name of the separator element
   */
  separator = 'p-stepper-separator',
}

export interface StepperStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 10): runtime merged from StepperStyle.js.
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

interface ClassParams {
  props: Record<string, unknown>
}

const classes: Record<string, string | ((params: ClassParams) => unknown)> = {
  root: ({ props }) => [
    'p-stepper p-component',
    {
      'p-readonly': props.linear,
    },
  ],
  separator: 'p-stepper-separator',
}

const stepperStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'stepper',
  style,
  classes,
})

export default stepperStyle
