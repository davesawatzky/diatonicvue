/**
 *
 * CheckboxGroup is a component that groups multiple checkboxes, allowing users to select one or more options.
 *
 * [Live Demo](https://www.primevue.org/checkbox/)
 *
 * @module checkboxgroupstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/checkboxgroup'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum CheckboxGroupClasses {
  /**
   * Class name of the root element
   */
  root = 'p-checkbox-group',
}

export interface CheckboxGroupStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 7): runtime merged from CheckboxGroupStyle.js.
 * AD-7: zero runtime delta — every annotation/assertion is compile-time
 * only; the transpile diff is the documented style-module classes (the
 * checked-in d.ts always declared the classes enum, the runtime now
 * provides it; the const-ified default export; the BaseStyle import
 * rename — the verbatim types block binds the name `BaseStyle` to the
 * interface from the same module).
 * ------------------------------------------------------------------ */

const classes = {
  root: 'p-checkbox-group p-component',
}

const checkboxGroupStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'checkboxgroup',
  style,
  classes,
})

export default checkboxGroupStyle
