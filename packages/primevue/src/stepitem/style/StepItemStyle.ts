/**
 *
 * StepItem is a helper component for Stepper component.
 *
 * [Live Demo](https://www.primevue.org/stepper/)
 *
 * @module stepitemstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum StepItemClasses {
  /**
   * Class name of the root element
   */
  root = 'p-stepitem',
}

export interface StepItemStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 10): runtime merged from StepItemStyle.js.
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
    isActive: unknown
  }
}

const classes: Record<string, string | ((params: ClassParams) => unknown)> = {
  root: ({ instance }) => [
    'p-stepitem',
    {
      'p-stepitem-active': instance.isActive,
    },
  ],
}

const stepItemStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'stepitem',
  classes,
})

export default stepItemStyle
