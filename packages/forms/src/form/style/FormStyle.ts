/**
 *
 * [Live Demo](https://www.primevue.org/forms/)
 *
 * @module formstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum FormClasses {
  /**
   * The class of root element
   */
  root = 'p-form',
}

export interface FormStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * forms-js-to-ts-parity (batch 1): runtime merged from FormStyle.js.
 * AD-7: zero runtime delta — every annotation/assertion is compile-time
 * only; the transpile diff is the documented style-module classes (the
 * checked-in d.ts always declared the classes enum, the runtime now
 * provides it; the const-ified default export; the BaseStyle import
 * rename — `import type` stays for the interface, a value import joins
 * it for `extend`). The `root` class string keeps the full runtime
 * value (`p-form p-component`) verbatim — the enum member is the
 * documented single-class surface, untouched.
 * ------------------------------------------------------------------ */
const classes = {
  root: 'p-form p-component',
}

const formStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'form',
  classes,
})

export default formStyle
