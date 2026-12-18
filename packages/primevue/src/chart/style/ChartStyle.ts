/**
 *
 * Chart groups a collection of contents in tabs.
 *
 * [Live Demo](https://www.primevue.org/chart/)
 *
 * @module chartstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum ChartClasses {
  /**
   * Class name of the root element
   */
  root = 'p-chart',
}

export interface ChartStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 7): runtime merged from ChartStyle.js.
 * AD-7: zero runtime delta — every annotation/assertion is compile-time
 * only; the transpile diff is the documented style-module classes (the
 * checked-in d.ts always declared the classes enum, the runtime now
 * provides it; the const-ified default export; the BaseStyle import
 * rename — the verbatim types block binds the name `BaseStyle` to the
 * interface from the same module).
 * ------------------------------------------------------------------ */

const inlineStyles = {
  root: { position: 'relative' },
}

const classes = {
  root: 'p-chart',
}

const chartStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'chart',
  classes,
  inlineStyles,
})

export default chartStyle
