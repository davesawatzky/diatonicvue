/**
 *
 * FloatLabel visually integrates a label with its form element.
 *
 * [Live Demo](https://www.primevue.org/floatlabel/)
 *
 * @module floatlabelstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/floatlabel'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum FloatLabelClasses {
  /**
   * Class name of the root element
   */
  root = 'p-floatlabel',
}

export interface FloatLabelStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 8): runtime merged from FloatLabelStyle.js.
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
    'p-floatlabel',
    {
      'p-floatlabel-over': props.variant === 'over',
      'p-floatlabel-on': props.variant === 'on',
      'p-floatlabel-in': props.variant === 'in',
    },
  ],
}

const floatLabelStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'floatlabel',
  style,
  classes,
})

export default floatLabelStyle
