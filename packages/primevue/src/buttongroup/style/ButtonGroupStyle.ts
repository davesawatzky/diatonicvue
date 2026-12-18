/**
 *
 * A set of Buttons can be displayed together using the ButtonGroup component.
 *
 * [Live Demo](https://www.primevue.org/button/)
 *
 * @module buttongroupstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/buttongroup'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum ButtonGroupClasses {
  /**
   * Class name of the root element
   */
  root = 'p-buttongroup',
}

export interface ButtonGroupStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 7): runtime merged from ButtonGroupStyle.js.
 * AD-7: zero runtime delta — every annotation/assertion is compile-time
 * only; the transpile diff is the documented style-module classes (the
 * checked-in d.ts always declared the classes enum, the runtime now
 * provides it; the const-ified default export; the BaseStyle import
 * rename — the verbatim types block binds the name `BaseStyle` to the
 * interface from the same module).
 * ------------------------------------------------------------------ */

const classes = {
  root: 'p-buttongroup p-component',
}

const buttonGroupStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'buttongroup',
  style,
  classes,
})

export default buttonGroupStyle
