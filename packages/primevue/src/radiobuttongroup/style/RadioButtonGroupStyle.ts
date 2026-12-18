/**
 *
 * RadioButtonGroup is a component that groups multiple radio buttons, allowing users to select only one option from the group.
 *
 * [Live Demo](https://www.primevue.org/radiobuttongroup/)
 *
 * @module radiobuttongroupstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/radiobuttongroup'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum RadioButtonGroupClasses {
  /**
   * Class name of the root element
   */
  root = 'p-radiobutton-group',
}

export interface RadioButtonGroupStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 9): runtime merged from RadioButtonGroupStyle.js.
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
  root: 'p-radiobutton-group p-component',
}

const radioButtonGroupStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'radiobuttongroup',
  style,
  classes,
})

export default radioButtonGroupStyle
