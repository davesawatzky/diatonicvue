/**
 *
 * ProgressBar is a process status indicator.
 *
 * [Live Demo](https://www.primevue.org/progressbar)
 *
 * @module progressbarstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/progressbar'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum ProgressBarClasses {
  /**
   * Class name of the root element
   */
  root = 'p-progressbar',
  /**
   * Class name of the value element
   */
  value = 'p-progressbar-value',
  /**
   * Class name of the label element
   */
  label = 'p-progressbar-label',
}

export interface ProgressBarStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 9): runtime merged from ProgressBarStyle.js.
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
    determinate: unknown
    indeterminate: unknown
  }
}

const classes: Record<string, string | ((params: ClassParams) => unknown)> = {
  root: ({ instance }) => [
    'p-progressbar p-component',
    {
      'p-progressbar-determinate': instance.determinate,
      'p-progressbar-indeterminate': instance.indeterminate,
    },
  ],
  value: 'p-progressbar-value',
  label: 'p-progressbar-label',
}

const progressBarStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'progressbar',
  style,
  classes,
})

export default progressBarStyle
