/**
 *
 * SplitButton groups a set of commands in an overlay with a default command.
 *
 * [Live Demo](https://www.primevue.org/splitbutton/)
 *
 * @module splitbuttonstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/splitbutton'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum SplitButtonClasses {
  /**
   * Class name of the root element
   */
  root = 'p-splitbutton',
  /**
   * Class name of the button element
   */
  pcButton = 'p-splitbutton-button',
  /**
   * Class name of the dropdown element
   */
  pcDropdown = 'p-splitbutton-dropdown',
}

export interface SplitButtonStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 10): runtime merged from SplitButtonStyle.js.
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
    hasFluid: unknown
  }
}

const classes: Record<string, string | ((params: ClassParams) => unknown)> = {
  root: ({ instance, props }) => [
    'p-splitbutton p-component',
    {
      'p-splitbutton-raised': props.raised,
      'p-splitbutton-rounded': props.rounded,
      'p-splitbutton-fluid': instance.hasFluid,
    },
  ],
  pcButton: 'p-splitbutton-button',
  pcDropdown: 'p-splitbutton-dropdown',
}

const splitButtonStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'splitbutton',
  style,
  classes,
})

export default splitButtonStyle
