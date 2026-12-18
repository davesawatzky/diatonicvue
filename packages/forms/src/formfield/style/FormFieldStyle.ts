/**
 *
 * [Live Demo](https://www.primevue.org/forms/)
 *
 * @module formfieldstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum FormFieldClasses {
  /**
   * The class of root element
   */
  root = 'p-formfield',
}

export interface FormFieldStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * forms-js-to-ts-parity (batch 1): runtime merged from
 * FormFieldStyle.js. AD-7: zero runtime delta — every
 * annotation/assertion is compile-time only; the transpile diff is the
 * documented style-module classes (the checked-in d.ts always declared
 * the classes enum, the runtime now provides it; the const-ified
 * default export; the BaseStyle import rename — `import type` stays
 * for the interface, a value import joins it for `extend`). The `root`
 * class string keeps the full runtime value (`p-formfield
 * p-component`) verbatim — the enum member is the documented
 * single-class surface, untouched.
 * ------------------------------------------------------------------ */
const classes = {
  root: 'p-formfield p-component',
}

const formFieldStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'formfield',
  classes,
})

export default formFieldStyle
