/**
 *
 * Step is a helper component for Stepper component.
 *
 * [Live Demo](https://www.primevue.org/stepper/)
 *
 * @module stepstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum StepClasses {
  /**
   * Class name of the root element
   */
  root = 'p-step',
  /**
   * Class name of the header element
   */
  header = 'p-step-header',
  /**
   * Class name of the number element
   */
  number = 'p-step-number',
  /**
   * Class name of the title element
   */
  title = 'p-step-title',
}

export interface StepStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 10): runtime merged from StepStyle.js.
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
  instance: {
    active: unknown
    isStepDisabled: unknown
  }
}

const classes: Record<string, string | ((params: ClassParams) => unknown)> = {
  root: ({ instance }) => [
    'p-step',
    {
      'p-step-active': instance.active,
      'p-disabled': instance.isStepDisabled,
    },
  ],
  header: 'p-step-header',
  number: 'p-step-number',
  title: 'p-step-title',
}

const stepStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'step',
  classes,
})

export default stepStyle
