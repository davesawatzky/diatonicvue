/**
 *
 * AccordionHeader is a helper component for Accordion component.
 *
 * [Live Demo](https://www.primevue.org/accordion/)
 *
 * @module accordionheaderstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum AccordionHeaderClasses {
  /**
   * Class name of the root element
   */
  root = 'p-accordionheader',
  /**
   * Class name of the toggleicon element
   */
  toggleicon = 'p-accordionheader-toggle-icon',
}

export interface AccordionHeaderStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 7): runtime merged from AccordionHeaderStyle.js.
 * AD-7: zero runtime delta — every annotation/assertion is compile-time
 * only; the transpile diff is the documented style-module classes (the
 * checked-in d.ts always declared the classes enum, the runtime now
 * provides it; the const-ified default export; the BaseStyle import
 * rename — the verbatim types block binds the name `BaseStyle` to the
 * interface from the same module).
 * ------------------------------------------------------------------ */

const classes = {
  root: 'p-accordionheader',
  toggleicon: 'p-accordionheader-toggle-icon',
}

const accordionHeaderStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'accordionheader',
  classes,
})

export default accordionHeaderStyle
