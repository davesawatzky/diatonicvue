/**
 *
 * StepPanel is a helper component for Stepper component.
 *
 * [Live Demo](https://www.primevue.org/stepper/)
 *
 * @module steppanelstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum StepPanelClasses {
  /**
   * Class name of the root element
   */
  root = 'p-steppanel',
}

export interface StepPanelStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 10): runtime merged from StepPanelStyle.js.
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
    isVertical: unknown
    active: unknown
  }
}

const classes: Record<string, string | ((params: ClassParams) => unknown)> = {
  root: ({ instance }) => [
    'p-steppanel',
    {
      'p-steppanel-active': instance.isVertical && instance.active,
    },
  ],
  contentWrapper: 'p-steppanel-content-wrapper',
  content: 'p-steppanel-content',
}

const stepPanelStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'steppanel',
  classes,
})

export default stepPanelStyle
