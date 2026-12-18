/**
 *
 * Accordion groups a collection of contents in tabs.
 *
 * [Live Demo](https://www.primevue.org/accordion/)
 *
 * @module accordionstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/accordion'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum AccordionClasses {
  /**
   * Class name of the root element
   */
  root = 'p-accordion',
}

export interface AccordionStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 7): runtime merged from AccordionStyle.js.
 * AD-7: zero runtime delta — every annotation/assertion is compile-time
 * only; the transpile diff is the documented style-module classes (the
 * checked-in d.ts always declared the classes enum, the runtime now
 * provides it; the const-ified default export; the BaseStyle import
 * rename — the verbatim types block binds the name `BaseStyle` to the
 * interface from the same module).
 * ------------------------------------------------------------------ */

const classes = {
  root: 'p-accordion p-component',
}

const accordionStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'accordion',
  style,
  classes,
})

export default accordionStyle
