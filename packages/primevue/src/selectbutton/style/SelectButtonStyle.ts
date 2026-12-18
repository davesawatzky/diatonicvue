/**
 *
 * SelectButton is used to choose single or multiple items from a list using buttons.
 *
 * [Live Demo](https://www.primevue.org/selectbutton/)
 *
 * @module selectbuttonstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/selectbutton'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum SelectButtonClasses {
  /**
   * Class name of the root element
   */
  root = 'p-selectbutton',
}

export interface SelectButtonStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 9): runtime merged from SelectButtonStyle.js.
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
  instance: {
    $invalid: unknown
  }
}

const classes: Record<string, string | ((params: ClassParams) => unknown)> = {
  root: ({ props, instance }) => [
    'p-selectbutton p-component',
    {
      'p-invalid': instance.$invalid, // @todo: check
      'p-selectbutton-fluid': props.fluid,
    },
  ],
}

const selectButtonStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'selectbutton',
  style,
  classes,
})

export default selectButtonStyle
